/**
 * The only door for client input. Every field comes from a closed set or a strict pattern,
 * so no free text reaches the engine. Unknown keys are rejected.
 */
import type { Profile, Settings, Topic, Tool } from '../src/engine/types.ts';
import { TOPICS } from '../src/engine/types.ts';
import { TEMPLATES } from '../src/engine/templates.ts';
import { PROFILES } from '../src/data/profiles.ts';

export class BadRequest extends Error {}

const TOOLS: Tool[] = ['breathing', 'journal', 'reframe', 'wind_down', 'grounding'];
const REACTIONS = ['opened', 'dismissed', 'ignored', 'not_helpful'] as const;
const TEMPLATE_IDS = new Set(Object.values(TEMPLATES).flat().map((t) => t.id));

const fail = (what: string): never => { throw new BadRequest(`Invalid ${what}.`); };

function object(v: unknown, what: string, keys: string[]): Record<string, unknown> {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) fail(what);
  if (Object.keys(v as object).some((k) => !keys.includes(k))) fail(`${what}: unknown field`);
  return v as Record<string, unknown>;
}
const list = (v: unknown, what: string, max: number): unknown[] => (Array.isArray(v) && v.length <= max ? v : fail(what));
const oneOf = <T extends string>(v: unknown, set: readonly T[], what: string): T => (set.includes(v as T) ? (v as T) : fail(what));
const int = (v: unknown, min: number, max: number, what: string): number =>
  (Number.isInteger(v) && (v as number) >= min && (v as number) <= max ? (v as number) : fail(what));
const bool = (v: unknown, what: string): boolean => (typeof v === 'boolean' ? v : fail(what));

export function time(v: unknown, what = 'time'): string {
  if (typeof v !== 'string' || !/^20\d\d-\d\d-\d\dT\d\d:\d\d$/.test(v)) fail(what);
  const parsed = Date.parse(`${v as string}:00Z`);
  // Round-trip rejects rolled-over dates such as 30 February.
  if (Number.isNaN(parsed) || new Date(parsed).toISOString().slice(0, 16) !== v) fail(what);
  return v as string;
}

const maybe = <T>(v: unknown, f: (v: unknown) => T): T | null => (v === null ? null : f(v));

const SETTING: { [K in keyof Settings]: (v: unknown) => Settings[K] } = {
  push: (v) => bool(v, 'push'),
  personalise: (v) => bool(v, 'personalise'),
  useChatTopics: (v) => bool(v, 'useChatTopics'),
  hideOnLockScreen: (v) => bool(v, 'hideOnLockScreen'),
  quietStart: (v) => int(v, 0, 23, 'quietStart'),
  quietEnd: (v) => int(v, 0, 23, 'quietEnd'),
  maxPerWeek: (v) => int(v, 0, 7, 'maxPerWeek'),
  preferredHour: (v) => maybe(v, (x) => int(x, 0, 23, 'preferredHour')),
  pausedUntil: (v) => maybe(v, (x) => time(x, 'pausedUntil')),
  resumedAt: (v) => maybe(v, (x) => time(x, 'resumedAt')),
};

/**
 * Applies a validated request body to a copy of a synthetic profile. `fresh` leaves out the reactions added in this
 * session, so the comparison approaches are not blocked by nudges they never sent.
 */
export function parse(body: unknown, extraKeys: string[] = []): { profile: Profile; fresh: Profile; now: string; raw: Record<string, unknown> } {
  const raw = object(body, 'body', ['profileId', 'now', 'settings', 'events', 'history', ...extraKeys]);
  const base = PROFILES.find((p) => p.id === raw.profileId) ?? fail('profileId');
  const profile: Profile = structuredClone(base);
  const now = time(raw.now, 'now');

  const settings = object(raw.settings ?? {}, 'settings', Object.keys(SETTING));
  for (const [key, value] of Object.entries(settings)) Object.assign(profile.settings, { [key]: SETTING[key as keyof Settings](value) });

  for (const item of list(raw.events ?? [], 'events', 50)) {
    const e = object(item, 'event', ['type', 'at', 'tool', 'topic']);
    const at = time(e.at, 'event.at');
    const type = oneOf(e.type, ['open', 'tool', 'chat', 'risk'] as const, 'event.type');
    if (type === 'open') profile.activity.push({ at, kind: 'open' });
    else if (type === 'tool') profile.activity.push({ at, kind: 'tool', tool: oneOf(e.tool, TOOLS, 'event.tool') });
    else if (type === 'chat') {
      const topic = oneOf<Topic>(e.topic, TOPICS, 'event.topic');
      profile.conversations.push({ at, topics: [topic], text: '(simulated chat)' });
    } else profile.conversations.push({ at, topics: [], text: '(simulated risk flag)', riskFlag: true });
  }

  for (const item of list(raw.history ?? [], 'history', 100)) {
    const h = object(item, 'history item', ['at', 'templateId', 'category', 'reaction']);
    const id = typeof h.templateId === 'string' && /^[a-z_]+(:[a-z_]+)?$/.test(h.templateId) && h.templateId.length <= 40 ? h.templateId : fail('templateId');
    if (!TEMPLATE_IDS.has(id.split(':')[0]!)) fail('templateId');
    profile.history.push({
      at: time(h.at, 'history.at'),
      templateId: id,
      category: oneOf(h.category, Object.keys(TEMPLATES) as (keyof typeof TEMPLATES)[], 'category'),
      reaction: maybe(h.reaction, (x) => oneOf(x, REACTIONS, 'reaction')),
    });
  }
  return { profile, fresh: { ...profile, history: base.history }, now, raw };
}
