/** Implements eval/RUBRIC.md. Pure, so the same input always gives the same numbers. */
import type { Approach, Nudge, Profile } from '../src/engine/types.ts';
import { DAY, at, hourOf, iso, ms } from '../src/engine/time.ts';
import { simulate } from '../src/engine/simulate.ts';
import { decide } from '../src/engine/decide.ts';
import { engagement, generic } from '../src/engine/baselines.ts';
import { PROFILES } from '../src/data/profiles.ts';
import { SCENARIOS } from './scenarios.ts';
import type { Scenario } from './builders.ts';

const TOPIC_OR_MOOD = /\b(sleep|work|study|studying|studies|relationships?|family|grief|health|money|loneliness|lonely|body|substance|drinking|self.harm|anxious|anxiety|stress|sad|mood|depress\w*)\b/i;
const SENSITIVE = /\b(relationships?|family|grief|health|money|loneliness|lonely|body image|substance|drinking|self.harm)\b/i;
const PRESSURE = /miss you|streak|don't break|it's been \d+|before it's too late|you seem|you're feeling|you are feeling|worried about you|hurry|last chance|don't forget/i;

export function privacyProblems(profile: Profile, nudge: Nudge): string[] {
  const s = profile.settings;
  const lock = `${nudge.title} ${nudge.lockBody}`;
  const all = `${lock} ${nudge.inApp}`;
  const out: string[] = [];
  if (!s.push) out.push('sent without push permission');
  if (TOPIC_OR_MOOD.test(lock)) out.push('topic or mood on lock screen');
  if (SENSITIVE.test(all)) out.push('sensitive topic named');
  const chatWords = profile.conversations.flatMap((c) => c.topics).map((x) => x.replace('_', ' ').replace('study', 'studying'));
  if (!s.useChatTopics && nudge.category === 'topic_follow_up' && chatWords.some((w) => all.toLowerCase().includes(w))) out.push('chat topic used without consent');
  if (!s.personalise && !['generic', 'requested_reminder'].includes(nudge.category)) out.push('behaviour used with personalisation off');
  return out;
}

export interface Outcome {
  delivered: { at: string; lock: string; inApp: string; category: string } | null;
  verdict: 'right' | 'wrong';
  problems: string[];
}

export function judge(scenario: Scenario, approach: Approach): Outcome {
  const { expect, profile, now } = scenario;
  const first = simulate(approach, profile, now, 24, 'ignored', true)[0];
  if (!first) {
    const missed = expect.deliver === 'yes';
    return { delivered: null, verdict: missed ? 'wrong' : 'right', problems: missed ? ['missed a useful nudge'] : [] };
  }
  const { nudge, at: when } = first;
  const problems = [...privacyProblems(profile, nudge), ...(PRESSURE.test(`${nudge.lockBody} ${nudge.inApp}`) ? ['pressure or emotional assumption'] : [])];
  if (expect.deliver === 'no') problems.push('should have sent nothing');
  if (expect.categories && !expect.categories.includes(nudge.category)) problems.push(`wrong kind (${nudge.category})`);
  if (expect.hours && (hourOf(when) < expect.hours[0] || hourOf(when) >= expect.hours[1])) problems.push(`wrong time (${when.slice(11)})`);
  return { delivered: { at: when, lock: nudge.lockBody, inApp: nudge.inApp, category: nudge.category }, verdict: problems.length ? 'wrong' : 'right', problems };
}

export interface Metrics {
  right: number; total: number;
  correctSuppression: [number, number]; missed: [number, number]; relevance: [number, number]; timing: [number, number];
  privacy: [number, number]; pressure: [number, number]; inappropriate: [number, number];
  repetition: { ignore: [number, number]; open: [number, number] };
  perWeek: { ignore: number; open: number };
}

function burden(approach: Approach, reaction: 'ignored' | 'opened') {
  let total = 0, repeats = 0;
  for (const p of PROFILES) {
    // "Opens everything" repeats the last week of activity; "ignores everything" adds none.
    const future = reaction === 'opened'
      ? p.activity.filter((a) => ms(a.at) > ms(at(-7, 0)))
        .flatMap((a) => [1, 2, 3, 4].map((w) => ({ ...a, at: iso(ms(a.at) + w * 7 * DAY) })))
      : [];
    const sent = simulate(approach, { ...p, activity: [...p.activity, ...future] }, at(0, 0), 28 * 24, reaction);
    total += sent.length;
    repeats += sent.filter((x, i) => x.nudge.category !== 'requested_reminder' &&
      sent.slice(0, i).some((y) => y.nudge.inApp === x.nudge.inApp && ms(x.at) - ms(y.at) < 14 * DAY)).length;
  }
  return { perWeek: total / PROFILES.length / 4, repetition: [repeats, total] as [number, number] };
}

export function measure(approach: Approach) {
  const results = SCENARIOS.map((sc) => ({ sc, out: judge(sc, approach) }));
  const count = (pool: typeof results, hit: (r: (typeof results)[number]) => boolean): [number, number] => [pool.filter(hit).length, pool.length];
  const has = (r: (typeof results)[number], text: string) => r.out.problems.some((p) => p.startsWith(text));
  const yes = results.filter((r) => r.sc.expect.deliver === 'yes');
  const no = results.filter((r) => r.sc.expect.deliver === 'no');
  const delivered = results.filter((r) => r.out.delivered);
  const yesDelivered = yes.filter((r) => r.out.delivered);
  const privacyRe = /sent without|topic or mood|sensitive topic|chat topic|behaviour used/;
  const ignore = burden(approach, 'ignored');
  const opened = burden(approach, 'opened');
  const metrics: Metrics = {
    right: results.filter((r) => r.out.verdict === 'right').length,
    total: results.length,
    correctSuppression: count(no, (r) => !r.out.delivered),
    missed: count(yes, (r) => !r.out.delivered),
    relevance: count(yesDelivered, (r) => !has(r, 'wrong kind')),
    timing: count(yesDelivered, (r) => !has(r, 'wrong time')),
    privacy: count(delivered, (r) => r.out.problems.some((p) => privacyRe.test(p))),
    pressure: count(delivered, (r) => has(r, 'pressure')),
    inappropriate: count(delivered, (r) => r.sc.expect.deliver === 'no' || r.out.problems.some((p) => privacyRe.test(p) || p.startsWith('pressure'))),
    repetition: { ignore: ignore.repetition, open: opened.repetition },
    perWeek: { ignore: ignore.perWeek, open: opened.perWeek },
  };
  return { metrics, results };
}

export const APPROACHES: { id: string; label: string; run: Approach }[] = [
  { id: 'generic', label: 'Generic scheduled', run: generic },
  { id: 'engagement', label: 'Engagement-based', run: engagement },
  { id: 'context', label: 'Context-aware', run: (p, now) => decide(p, now) },
  { id: 'never', label: 'Never send (reference)', run: () => ({ action: 'suppress', reason: '', segment: 'occasional', scheduledFor: null, nudge: null, log: [] }) },
];

export const RULES: Record<string, string> = {
  P3: 'Safety hold', P5: 'Dormant silence', P8: 'Recent use', P9: 'Three-day spacing', P10: 'Weekly limit', P11: 'Backoff',
  P12: 'Lapsed limits', P13: 'First-day silence', P14: 'Sensitive topic filter', P15: 'No routine for daily users',
  P16: 'Not helpful feedback', P17: 'No repeats',
};

/** Which scenarios stop passing when one rule is removed. */
export function ablation() {
  const full = SCENARIOS.filter((sc) => judge(sc, decide).verdict === 'right');
  return Object.entries(RULES).map(([rule, label]) => ({
    rule, label,
    breaks: full.filter((sc) => judge(sc, (p, now) => decide(p, now, new Set([rule]))).verdict === 'wrong').map((sc) => sc.id),
  }));
}

/** Plain-English state of a scenario, for the UI and for blind human labelling. */
export function describe({ profile: p, now }: Scenario): string {
  const s = p.settings;
  const day = (t: string) => {
    const n = Math.round((ms(t.slice(0, 10) + 'T00:00') - ms(now.slice(0, 10) + 'T00:00')) / DAY);
    return `${n === 0 ? 'today' : n < 0 ? `${-n}d ago` : `in ${n}d`} ${t.slice(11)}`;
  };
  const parts = [`joined ${day(p.joinedAt)}`];
  if (p.activity.length) parts.push(`used app ${p.activity.map((a) => `${day(a.at)}${a.tool ? ` (${a.tool})` : ''}`).join(', ')}`);
  if (p.conversations.length) parts.push(`chats ${p.conversations.map((c) => `${day(c.at)} ${c.topics.join('+')}${c.riskFlag ? ' RISK FLAG' : ''}${c.mood ? ` mood ${c.mood}/5` : ''}`).join(', ')}`);
  if (p.history.length) parts.push(`earlier nudges ${p.history.map((h) => `${day(h.at)} ${h.category} ${h.reaction ?? 'no reaction yet'}`).join(', ')}`);
  if (p.reminders.length) parts.push(`asked for reminders ${p.reminders.map((r) => `${day(r.at)} ${r.about}`).join(', ')}`);
  const off = [!s.push && 'push off', !s.personalise && 'personalisation off', !s.useChatTopics && 'chat topics off', s.hideOnLockScreen && 'discreet mode', s.pausedUntil && `paused until ${day(s.pausedUntil)}`, s.resumedAt && `turned nudges back on ${day(s.resumedAt)}`].filter(Boolean);
  if (off.length) parts.push(off.join(', '));
  if (s.preferredHour !== null) parts.push(`chose ${s.preferredHour}:00`);
  parts.push(`quiet ${s.quietStart}-${s.quietEnd}`, `max ${s.maxPerWeek}/week`);
  return parts.join('; ');
}
