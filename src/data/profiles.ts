/** Synthetic people. No real conversations, names or data. */
import type { Activity, Conversation, Profile, Settings, Tool, Topic } from '../engine/types.ts';
import { at } from '../engine/time.ts';

const settings = (over: Partial<Settings> = {}): Settings => ({
  push: true, personalise: true, useChatTopics: false, hideOnLockScreen: false,
  quietStart: 22, quietEnd: 8, maxPerWeek: 3, preferredHour: null, pausedUntil: null, resumedAt: null, ...over,
});
const open = (day: number, hour: number): Activity => ({ at: at(day, hour), kind: 'open' });
const tool = (day: number, hour: number, t: Tool): Activity => ({ at: at(day, hour), kind: 'tool', tool: t });
const chat = (day: number, hour: number, topics: Topic[], text: string, mood?: Conversation['mood']): Conversation =>
  ({ at: at(day, hour), topics, text, ...(mood ? { mood } : {}) });

export const PROFILES: Profile[] = [
  {
    id: 'meera', name: 'Meera', journey: 'New user', note: 'Joined two days ago, tried one breathing exercise and opted in to chat topics.',
    joinedAt: at(-2, 12), settings: settings({ useChatTopics: true }),
    activity: [open(-2, 12), tool(-1, 19, 'breathing')],
    conversations: [chat(-2, 12, ['study'], 'Exams are close and I keep rereading the same page.', 2)],
    reminders: [], history: [],
  },
  {
    id: 'arjun', name: 'Arjun', journey: 'Daily user', note: 'Opens the app most evenings. Opted in to chat topics.',
    joinedAt: at(-90, 12), settings: settings({ useChatTopics: true }),
    activity: [open(-6, 21), open(-5, 21), open(-4, 22), open(-3, 21), open(-2, 20), tool(-1, 21, 'wind_down')],
    conversations: [chat(-1, 21, ['sleep'], 'Lying awake again, so I tried the wind-down.', 3)],
    reminders: [], history: [],
  },
  {
    id: 'sana', name: 'Sana', journey: 'Occasional user', note: 'Drops in around lunch, once or twice a week. Opted in to chat topics.',
    joinedAt: at(-60, 12), settings: settings({ useChatTopics: true }),
    activity: [open(-12, 13), open(-9, 13), open(-3, 13)],
    conversations: [chat(-3, 13, ['work'], 'My manager moved the deadline up and I have not told anyone I am behind.', 2)],
    reminders: [], history: [{ at: at(-9, 13), templateId: 'routine_a', category: 'routine', reaction: 'opened' }],
  },
  {
    id: 'dev', name: 'Dev', journey: 'Disengaged', note: 'Nothing for 18 days.',
    joinedAt: at(-80, 12), settings: settings(),
    activity: [open(-27, 19), open(-22, 20), open(-18, 19)],
    conversations: [chat(-18, 19, ['work'], 'Long week. I do not have much to say.', 3)],
    reminders: [], history: [],
  },
  {
    id: 'priya', name: 'Priya', journey: 'Dismisses nudges', note: 'Swiped away the last two.',
    joinedAt: at(-45, 12), settings: settings(),
    activity: [open(-8, 18), open(-5, 18), open(-2, 18)],
    conversations: [],
    reminders: [],
    history: [
      { at: at(-9, 18), templateId: 'routine_a', category: 'routine', reaction: 'dismissed' },
      { at: at(-3, 18), templateId: 'routine_b', category: 'routine', reaction: 'dismissed' },
    ],
  },
  {
    id: 'kabir', name: 'Kabir', journey: 'Personalisation off', note: 'Chose 09:00 and switched personalisation off.',
    joinedAt: at(-30, 12), settings: settings({ personalise: false, preferredHour: 9 }),
    activity: [open(-4, 22), tool(-2, 22, 'journal')],
    conversations: [chat(-2, 22, ['money'], 'Rent went up and I am counting every day.', 2)],
    reminders: [], history: [],
  },
  {
    id: 'nisha', name: 'Nisha', journey: 'Sensitive topic', note: 'Opted in to chat topics, then talked about something at home yesterday.',
    joinedAt: at(-40, 12), settings: settings({ useChatTopics: true }),
    activity: [open(-8, 20), open(-4, 20), open(-1, 20)],
    conversations: [
      chat(-4, 20, ['work'], 'The new shift pattern is tiring.', 3),
      chat(-1, 20, ['family'], 'Dad and I argued and I said something I regret.', 2),
    ],
    reminders: [], history: [],
  },
  {
    id: 'rohan', name: 'Rohan', journey: 'Safety hold', note: 'A conversation was flagged for risk two days ago.',
    joinedAt: at(-50, 12), settings: settings(),
    activity: [open(-6, 23), open(-2, 23)],
    conversations: [{ ...chat(-2, 23, ['loneliness'], '[Flagged conversation. Text withheld in this prototype.]', 1), riskFlag: true }],
    reminders: [{ at: at(0, 21), about: 'check_in' }], history: [],
  },
];
