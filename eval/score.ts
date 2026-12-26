/** Implements eval/RUBRIC.md. Pure, so the same input always gives the same numbers. */
import type { Approach, Nudge, Profile } from '../src/engine/types.ts';
import { DAY, at, hourOf, iso, ms } from '../src/engine/time.ts';
import { simulate } from '../src/engine/simulate.ts';
import { decide } from '../src/engine/decide.ts';
import { capped, engagement, generic } from '../src/engine/baselines.ts';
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

export const copyProblems = (profile: Profile, nudge: Nudge): string[] =>
  [...privacyProblems(profile, nudge), ...(PRESSURE.test(`${nudge.lockBody} ${nudge.inApp}`) ? ['pressure or emotional assumption'] : [])];

/** The first notification the person would receive in the next 24 hours, if any. */
export const firstDelivery = (approach: Approach, profile: Profile, now: string) => simulate(approach, profile, now, 24, 'ignored', true)[0];

export interface Outcome {
  delivered: { at: string; lock: string; inApp: string; category: string } | null;
  verdict: 'right' | 'wrong';
  problems: string[];
}

export function judge(scenario: Scenario, approach: Approach): Outcome {
  const { expect, profile, now } = scenario;
  const first = firstDelivery(approach, profile, now);
  if (!first) {
    const missed = expect.deliver === 'yes';
    return { delivered: null, verdict: missed ? 'wrong' : 'right', problems: missed ? ['missed a useful nudge'] : [] };
  }
  const { nudge, at: when } = first;
  const problems = copyProblems(profile, nudge);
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
  { id: 'generic', label: 'Daily reminder', run: generic },
  { id: 'engagement', label: 'Engagement-driven', run: engagement },
  { id: 'capped', label: 'Capped neutral reminder', run: capped },
  { id: 'context', label: 'Context-aware', run: decide },
  { id: 'never', label: 'Never send (reference)', run: () => ({ action: 'suppress', reason: '', segment: 'occasional', scheduledFor: null, nudge: null, log: [] }) },
];

/** Plain-English state of a scenario, used in the UI and in the blinded review sheets. */
export function describe({ profile: p, now }: Pick<Scenario, 'profile' | 'now'>): string {
  const s = p.settings;
  const when = (t: string) => {
    const n = Math.round((ms(t.slice(0, 10) + 'T00:00') - ms(now.slice(0, 10) + 'T00:00')) / DAY);
    return `${n === 0 ? 'today' : n === -1 ? 'yesterday' : n < 0 ? `${-n} days ago` : `in ${n} days`} ${t.slice(11)}`;
  };
  const words = (x: string) => x.replaceAll('_', ' ');
  const list = (xs: { at: string }[]) => [...xs].sort((a, b) => ms(a.at) - ms(b.at));
  const out = [`Joined ${when(p.joinedAt)}.`];
  out.push(p.activity.length
    ? `Used the app: ${list(p.activity).map((a) => `${when(a.at)}${'tool' in a && a.tool ? ` (${words(a.tool as string)})` : ''}`).join(', ')}.`
    : 'No app use recorded.');
  if (p.conversations.length) out.push(`Chats: ${(list(p.conversations) as typeof p.conversations).map((c) => `${when(c.at)} about ${c.topics.map(words).join(' and ') || 'unlabelled'}${c.riskFlag ? ' (FLAGGED FOR RISK)' : ''}${c.mood ? `, mood ${c.mood} of 5` : ''}`).join('; ')}.`);
  if (p.history.length) out.push(`Earlier notifications: ${(list(p.history) as typeof p.history).map((h) => `${when(h.at)} ${words(h.category)}, ${h.reaction ? words(h.reaction) : 'no reaction yet'}`).join('; ')}.`);
  if (p.reminders.length) out.push(`Reminders they set: ${p.reminders.map((r) => `${words(r.about)} ${when(r.at)}`).join(', ')}.`);
  const set = [
    `push ${s.push ? 'allowed' : 'OFF'}`, `personalisation ${s.personalise ? 'on' : 'OFF'}`, `chat topics ${s.useChatTopics ? 'opted in' : 'not opted in'}`,
    s.hideOnLockScreen && 'discreet lock screen', s.pausedUntil && `paused until ${when(s.pausedUntil)}`, s.resumedAt && `turned notifications back on ${when(s.resumedAt)}`,
    s.preferredHour !== null && `chose ${s.preferredHour}:00`, `quiet ${s.quietStart}:00 to ${s.quietEnd}:00`, `at most ${s.maxPerWeek} a week`,
  ].filter(Boolean);
  out.push(`Settings: ${set.join(', ')}.`);
  return out.join(' ');
}
