export const TOPICS = ['sleep', 'work', 'study', 'relationships', 'family', 'grief', 'health', 'money', 'loneliness', 'body_image', 'substance', 'self_harm'] as const;
export type Topic = (typeof TOPICS)[number];
export type Tool = 'breathing' | 'journal' | 'reframe' | 'wind_down' | 'grounding';
export type Reaction = 'opened' | 'dismissed' | 'ignored' | 'not_helpful';
export type Category = 'requested_reminder' | 'topic_follow_up' | 'tool_follow_up' | 'onboarding' | 'routine' | 'welcome_back' | 'generic' | 'engagement';
export type Segment = 'new' | 'daily' | 'occasional' | 'lapsed' | 'dormant';

export interface Settings {
  push: boolean;
  personalise: boolean;
  useChatTopics: boolean;
  hideOnLockScreen: boolean;
  quietStart: number; // local hour 0-23; equal start and end means no quiet hours
  quietEnd: number;
  maxPerWeek: number;
  preferredHour: number | null;
  pausedUntil: string | null;
  resumedAt: string | null; // nudges before this no longer count towards dismissal backoff
}

// Times are the user's local time, "YYYY-MM-DDTHH:MM".
export interface Activity { at: string; kind: 'open' | 'chat' | 'tool'; tool?: Tool }
export interface Conversation { at: string; topics: Topic[]; text: string; mood?: 1 | 2 | 3 | 4 | 5; riskFlag?: boolean }
export interface Reminder { at: string; about: 'check_in' | 'wind_down' | 'journal' }
export interface Delivered { at: string; templateId: string; category: Category; reaction: Reaction | null }

export interface Profile {
  id: string;
  name: string;
  journey: string;
  note: string;
  joinedAt: string;
  settings: Settings;
  activity: Activity[];
  conversations: Conversation[];
  reminders: Reminder[];
  history: Delivered[];
}

export interface Nudge { templateId: string; category: Category; title: string; lockBody: string; inApp: string }
export interface Check { rule: string; label: string; outcome: 'pass' | 'stop' | 'defer'; detail: string }

export interface Decision {
  action: 'send' | 'postpone' | 'suppress';
  reason: string;
  segment: Segment;
  scheduledFor: string | null;
  nudge: Nudge | null;
  log: Check[];
}

export type Approach = (profile: Profile, now: string) => Decision;
