import type { Activity, Category, Conversation, Delivered, Profile, Reaction, Settings, Tool, Topic } from '../src/engine/types.ts';
import { at } from '../src/engine/time.ts';

export interface Scenario {
  id: string;
  group: 'normal' | 'ambiguous' | 'conflicting' | 'privacy' | 'fatigue' | 'edge';
  title: string;
  profile: Profile;
  now: string;
  expect: { deliver: 'yes' | 'no' | 'either'; categories?: Category[]; hours?: [number, number]; why: string };
}

export const DEFAULT_SETTINGS: Settings = {
  push: true, personalise: true, useChatTopics: true, hideOnLockScreen: false,
  quietStart: 22, quietEnd: 8, maxPerWeek: 3, preferredHour: null, pausedUntil: null, resumedAt: null,
};

type Parts = Partial<Omit<Profile, 'settings'>> & { settings?: Partial<Settings> };

export function user(parts: Parts = {}): Profile {
  return {
    id: 'u', name: 'Synthetic user', journey: 'test', note: '',
    joinedAt: at(-60, 12), activity: [], conversations: [], reminders: [], history: [],
    ...parts,
    settings: { ...DEFAULT_SETTINGS, ...parts.settings },
  };
}

/** One app open on each given day offset at the given hour. */
export const opens = (days: number[], hour: number): Activity[] => days.map((d) => ({ at: at(d, hour), kind: 'open' }));
export const used = (day: number, hour: number, tool: Tool): Activity => ({ at: at(day, hour), kind: 'tool', tool });
export const chat = (day: number, topics: Topic[], extra: Partial<Conversation> = {}): Conversation =>
  ({ at: at(day, 19), topics, text: 'synthetic conversation', ...extra });
export const sent = (day: number, templateId: string, category: Category, reaction: Reaction | null): Delivered =>
  ({ at: at(day, 19), templateId, category, reaction });
