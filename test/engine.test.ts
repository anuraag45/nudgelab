import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decide, LIMITS } from '../src/engine/decide.ts';
import { simulate } from '../src/engine/simulate.ts';
import { DAY, at, hourOf, iso, isQuiet, ms } from '../src/engine/time.ts';
import { TOPICS, type Profile, type Reaction, type Tool } from '../src/engine/types.ts';
import { SENSITIVE_TOPICS } from '../src/engine/templates.ts';
import { judge, privacyProblems, measure, APPROACHES } from '../eval/score.ts';
import { SCENARIOS } from '../eval/scenarios.ts';
import { chat, opens, sent, used, user } from '../eval/builders.ts';

/** f10 passes since turning nudges back on clears repeat memory. That change was made after seeing it fail. */
const KNOWN_FAILURES: string[] = [];

test('scenario set: size, unique ids, every group', () => {
  assert.ok(SCENARIOS.length >= 50);
  assert.equal(new Set(SCENARIOS.map((s) => s.id)).size, SCENARIOS.length);
  assert.equal(new Set(SCENARIOS.map((s) => s.group)).size, 6);
});

test('context-aware engine matches every label except the documented ones', () => {
  const failing = SCENARIOS.filter((s) => judge(s, decide).verdict === 'wrong').map((s) => s.id);
  assert.deepEqual(failing, KNOWN_FAILURES);
});

test('evaluation is reproducible', () => {
  for (const a of APPROACHES) assert.deepEqual(measure(a.run).metrics, measure(a.run).metrics);
});

test('recent use delays a nudge instead of dropping it', () => {
  const p = user({ activity: [...opens([-6, -3], 9), used(0, 8, 'breathing')], settings: { preferredHour: 9 } });
  const d = decide(p, at(0, 9));
  assert.equal(d.action, 'postpone');
  assert.equal(d.scheduledFor, at(1, 9));
  assert.ok(d.log.some((c) => c.rule === 'P8' && c.outcome === 'defer'));
});

test('a postponed nudge is never scheduled in the past and names the deciding rule', () => {
  const p = user({ activity: opens([-9, -6, -3], 19) });
  const d = decide(p, at(0, 23, 30));
  assert.equal(d.action, 'postpone');
  assert.equal(d.scheduledFor, at(1, 19));
  const blocked = decide(user({ settings: { push: false } }), at(0, 9));
  assert.equal(blocked.log.at(-1)!.rule, 'P1');
  assert.equal(blocked.log.at(-1)!.outcome, 'stop');
});

test('an ignored nudge is not followed by another the next day', () => {
  const p = user({ joinedAt: at(-2, 12), activity: [used(-1, 19, 'breathing')] });
  const days = simulate(decide, p, at(0, 0), 14 * 24, 'ignored').map((x) => ms(x.at));
  assert.ok(days.length >= 2);
  assert.ok(days.every((d, i) => i === 0 || d - days[i - 1]! >= 3 * DAY));
});

test('a safety hold does not lapse by time alone', () => {
  const flag = chat(-20, ['self_harm'], { riskFlag: true });
  const stayedAway = user({ activity: opens([-30, -25], 19), conversations: [flag] });
  assert.equal(decide(stayedAway, at(0, 19)).log.at(-1)!.rule, 'P3');
  const cameBack = user({ activity: opens([-10, -5], 19), conversations: [flag] });
  assert.equal(decide(cameBack, at(0, 19)).action, 'send');
});

test('one chat is followed up once', () => {
  const p = user({ activity: opens([-9, -6, -3], 13), conversations: [chat(-1, ['work'])] });
  const kinds = simulate(decide, p, at(0, 0), 7 * 24, 'opened').map((x) => x.nudge.category);
  assert.equal(kinds.filter((k) => k === 'topic_follow_up').length, 1);
  assert.ok(kinds.length > 1);
});

test('sleep content is raised only before quiet hours', () => {
  const morning = user({ activity: [...opens([-9, -6], 9), used(-1, 9, 'wind_down')], conversations: [chat(-1, ['sleep'])] });
  assert.equal(decide(morning, at(0, 9)).nudge!.category, 'routine');
  const evening = user({ activity: opens([-9, -6, -3], 20), conversations: [chat(-1, ['sleep'])] });
  assert.equal(decide(evening, at(0, 20)).nudge!.category, 'topic_follow_up');
});

test('turning nudges back on is followed by a nudge even if every message was used recently', () => {
  const history = [-20, -13, -10].map((d, i) => sent(d, `routine_${'abc'[i]}`, 'routine', 'ignored'));
  const base = { activity: opens([-5, -2], 19), history };
  assert.equal(decide(user({ ...base, settings: { resumedAt: at(-2, 12) } }), at(0, 19)).action, 'send');
});

test('turning chat topics off keeps chat content out', () => {
  const p = user({ activity: opens([-9, -6, -3], 19), conversations: [chat(-1, ['sleep'])], settings: { useChatTopics: false } });
  assert.equal(decide(p, at(0, 19)).nudge!.category, 'routine');
});

/** Seeded generator so a failure can be replayed. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomProfile(seed: number): Profile {
  const r = random(seed);
  const n = (max: number) => Math.floor(r() * max);
  const pick = <T>(xs: readonly T[]) => xs[n(xs.length)]!;
  const many = <T>(max: number, f: () => T) => Array.from({ length: n(max + 1) }, f);
  const when = () => at(-n(45), n(24), pick([0, 15, 30, 45]));
  const tools: Tool[] = ['breathing', 'journal', 'wind_down'];
  const recency = pick([0, 0, 10, 20, 35]);
  return user({
    id: `r${seed}`,
    joinedAt: at(-recency - n(60), n(24)),
    activity: many(20, () => (r() < 0.3 ? { at: at(-recency - n(15), n(24)), kind: 'tool' as const, tool: pick(tools) } : { at: at(-recency - n(15), n(24)), kind: 'open' as const })),
    conversations: many(4, () => ({ at: at(-recency - n(20), n(24)), topics: [pick(TOPICS)], text: 'x', riskFlag: r() < 0.08 })),
    reminders: r() < 0.2 ? [{ at: at(n(14), n(24)), about: 'check_in' as const }] : [],
    history: many(4, () => ({ at: when(), templateId: pick(['routine_a', 'tool_a:journal', 'welcome_a']), category: pick(['routine', 'tool_follow_up', 'welcome_back'] as const), reaction: pick<Reaction>(['opened', 'dismissed', 'ignored', 'not_helpful']) })),
    settings: {
      push: r() > 0.1, personalise: r() > 0.2, useChatTopics: r() > 0.3, hideOnLockScreen: r() > 0.7,
      quietStart: n(24), quietEnd: n(24), maxPerWeek: n(8),
      preferredHour: r() < 0.3 ? n(24) : null, pausedUntil: r() < 0.1 ? at(n(10), 0) : null,
    },
  });
}

test('guarantees hold over 1,500 random users simulated for four weeks', () => {
  let delivered = 0;
  for (let seed = 1; seed <= 1500; seed++) {
    const p = randomProfile(seed);
    const s = p.settings;
    const reaction: Reaction = seed % 2 ? 'ignored' : 'opened';
    const sent = simulate(decide, p, at(0, 0), 28 * 24, reaction);
    delivered += sent.length;
    const past = p.history.map((h) => ({ at: h.at, id: h.templateId, category: h.category }));
    const all = [...past, ...sent.map((x) => ({ at: x.at, id: x.nudge.templateId, category: x.nudge.category }))];

    for (const { at: when, nudge } of sent) {
      const t = ms(when);
      const where = `seed ${seed} at ${when}: ${nudge.templateId}`;
      const requested = nudge.category === 'requested_reminder';
      assert.ok(s.push, where);
      assert.ok(!s.pausedUntil || t >= ms(s.pausedUntil), where);
      assert.ok(!p.conversations.some((c) => c.riskFlag && ms(c.at) <= t && Math.floor(t / DAY) - Math.floor(ms(c.at) / DAY) <= LIMITS.safetyHoldDays), `safety hold, ${where}`);
      assert.deepEqual(privacyProblems(p, nudge), [], where);
      if (requested) continue;
      assert.ok(!isQuiet(hourOf(when), s.quietStart, s.quietEnd), `quiet hours, ${where}`);
      const others = all.filter((x) => x.category !== 'requested_reminder' && ms(x.at) < t);
      assert.ok(others.every((x) => t - ms(x.at) >= LIMITS.minGapHours * 3_600_000), `daily gap, ${where}`);
      assert.ok(others.filter((x) => t - ms(x.at) < 7 * DAY).length < Math.min(s.maxPerWeek, 2), `weekly cap, ${where}`);
      assert.ok(others.every((x) => x.id !== nudge.templateId || t - ms(x.at) >= LIMITS.repeatDays * DAY), `repeat, ${where}`);
      if (!s.personalise) assert.equal(nudge.category, 'generic', where);
      const isFollowUp = (c: string) => c === 'topic_follow_up' || c === 'tool_follow_up';
      if (isFollowUp(nudge.category)) {
        const previous = Math.max(0, ...others.filter((x) => isFollowUp(x.category)).map((x) => ms(x.at)));
        assert.ok([...p.conversations, ...p.activity.filter((a) => a.tool)].some((x) => ms(x.at) > previous && ms(x.at) <= t), `followed up once, ${where}`);
      }
      const used = [...p.activity, ...p.conversations].map((x) => ms(x.at)).filter((x) => x <= t);
      assert.ok(!p.conversations.some((c) => c.riskFlag && ms(c.at) <= t && !used.some((u) => Math.floor(u / DAY) > Math.floor(ms(c.at) / DAY))), `flag with no return, ${where}`);
      const mentioned = p.conversations.filter((c) => ms(c.at) <= t && t - ms(c.at) < 6 * DAY).flatMap((c) => c.topics);
      if (nudge.category === 'topic_follow_up') {
        assert.ok(s.useChatTopics, where);
        assert.ok(!mentioned.some((x) => SENSITIVE_TOPICS.includes(x)), `sensitive topic filter, ${where}`);
      }
    }
    if (reaction === 'ignored') assert.ok(sent.filter((x) => x.nudge.category !== 'requested_reminder').length <= 3, `backoff, seed ${seed}`);

    const d = decide(p, at(0, seed % 24));
    if (d.action === 'postpone') assert.ok(ms(d.scheduledFor!) > ms(at(0, seed % 24)), `seed ${seed}`);
    assert.equal(iso(ms(d.scheduledFor ?? at(0, 0))).length, 16);
  }
  assert.ok(delivered > 500, `the generator must exercise sending, got ${delivered}`);
});
