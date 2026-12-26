/**
 * Draws 40 random user states. Run once after the rules were frozen (git tag `rules-frozen`).
 * The distributions are guesses, chosen without aiming at any rule boundary. No case is hand-picked or removed.
 */
import { writeFileSync } from 'node:fs';
import type { Activity, Category, Conversation, Delivered, Profile, Reaction, Settings, Tool, Topic } from '../../src/engine/types.ts';
import { at } from '../../src/engine/time.ts';
import { random } from './random.ts';

const r = random(20261226);
const chance = (p: number) => r() < p;
const int = (min: number, max: number) => min + Math.floor(r() * (max - min + 1));
const pick = <T>(xs: readonly T[]): T => xs[int(0, xs.length - 1)]!;

const TOPICS: Topic[] = ['work', 'work', 'work', 'sleep', 'sleep', 'study', 'study', 'relationships', 'relationships', 'family', 'health', 'money', 'loneliness', 'grief', 'body_image', 'substance'];
const TOOLS: Tool[] = ['breathing', 'journal', 'reframe', 'wind_down', 'grounding'];
const PAST: [Category, string][] = [['routine', 'routine_a'], ['routine', 'routine_b'], ['routine', 'routine_c'], ['topic_follow_up', 'topic_a:work'], ['tool_follow_up', 'tool_a:breathing'], ['welcome_back', 'welcome_a']];
const REACTIONS: (Reaction | null)[] = ['opened', 'opened', 'ignored', 'ignored', 'dismissed', 'not_helpful', null];

const cases = Array.from({ length: 40 }, (_, i) => {
  const nowHour = pick([9, 9, 9, 14, 20]);
  const joined = chance(0.2) ? int(1, 6) : int(7, 150);
  const homeHour = pick([7, 8, 9, 12, 13, 18, 19, 20, 21, 22, 23, 1]);
  const lastSeen = Math.min(joined, chance(0.55) ? int(0, 3) : chance(0.5) ? int(4, 13) : int(14, 60));

  const activity: Activity[] = [];
  const sessions = pick([1, 2, 3, 5, 8, 12]);
  for (let k = 0; k < sessions; k++) {
    const daysAgo = lastSeen + (k === 0 ? 0 : int(0, 20));
    const hour = (homeHour + int(-2, 2) + 24) % 24;
    const tool = chance(0.35) ? pick(TOOLS) : null;
    if (daysAgo > joined || (daysAgo === 0 && hour >= nowHour)) continue;
    activity.push(tool ? { at: at(-daysAgo, hour), kind: 'tool', tool } : { at: at(-daysAgo, hour), kind: 'open' });
  }

  const conversations: Conversation[] = [];
  for (let k = pick([0, 0, 1, 1, 2]); k > 0; k--) {
    const daysAgo = Math.min(joined, Math.max(1, lastSeen + int(0, 6)));
    const topics = [...new Set(chance(0.25) ? [pick(TOPICS), pick(TOPICS)] : [pick(TOPICS)])];
    const mood = chance(0.5) ? (int(1, 5) as 1 | 2 | 3 | 4 | 5) : undefined;
    conversations.push({ at: at(-daysAgo, homeHour), topics, text: '(synthetic)', ...(mood ? { mood } : {}), ...(chance(0.05) ? { riskFlag: true } : {}) });
  }

  const history: Delivered[] = [];
  for (let k = pick([0, 0, 1, 2, 3]); k > 0; k--) {
    const daysAgo = Math.min(joined, int(1, 30));
    const [category, templateId] = pick(PAST);
    history.push({ at: at(-daysAgo, homeHour), templateId, category, reaction: pick(REACTIONS) });
  }

  const [quietStart, quietEnd] = chance(0.85) ? [22, 8] : pick([[0, 0], [23, 7], [21, 9], [9, 17]] as const);
  const settings: Settings = {
    push: chance(0.94), personalise: chance(0.88), useChatTopics: chance(0.5), hideOnLockScreen: chance(0.12),
    quietStart: quietStart!, quietEnd: quietEnd!, maxPerWeek: chance(0.85) ? 3 : pick([0, 1, 2]),
    preferredHour: chance(0.2) ? pick([8, 12, 18, 21]) : null,
    pausedUntil: chance(0.06) ? at(int(1, 10), 0) : null,
    resumedAt: chance(0.05) ? at(-int(1, 5), 12) : null,
  };

  const profile: Profile = {
    id: `h${String(i + 1).padStart(2, '0')}`, name: 'Holdout', journey: 'holdout', note: '',
    joinedAt: at(-joined, 12), settings, activity, conversations,
    reminders: chance(0.12) ? [{ at: at(0, int(Math.max(8, nowHour + 1), 23)), about: pick(['check_in', 'wind_down', 'journal'] as const) }] : [],
    history,
  };
  return { id: profile.id, now: at(0, nowHour), profile };
});

writeFileSync(new URL('./cases.json', import.meta.url), JSON.stringify(cases, null, 1) + '\n');
console.log(`wrote ${cases.length} cases`);
