import type { Category, Nudge, Topic } from './types.ts';

export const NAMEABLE_TOPICS: readonly Topic[] = ['sleep', 'work', 'study'];
export const SENSITIVE_TOPICS: readonly Topic[] = ['relationships', 'family', 'grief', 'health', 'money', 'loneliness', 'body_image', 'substance', 'self_harm'];

const SUBJECT: Record<string, string> = {
  sleep: 'sleep', work: 'work', study: 'studying',
  breathing: 'the breathing exercise', journal: 'your journal', reframe: 'the reframing exercise',
  wind_down: 'the wind-down', grounding: 'the grounding exercise',
};

const REMINDER: Record<string, string> = {
  check_in: 'Your check-in reminder.', wind_down: 'Your wind-down reminder.', journal: 'Your journaling reminder.',
};

interface Template { id: string; lock: string; text: (subject: string) => string }

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Lock screen lines carry no topic, mood or chat content. Detail appears only after unlock. */
export const TEMPLATES: Record<Category, Template[]> = {
  requested_reminder: [{ id: 'reminder', lock: 'The reminder you asked for.', text: (s) => REMINDER[s] ?? 'Your reminder.' }],
  topic_follow_up: [
    { id: 'topic_a', lock: 'A suggestion is here, if you want it.', text: (s) => `You mentioned ${SUBJECT[s]} recently. If it is still on your mind, a short exercise might help.` },
    { id: 'topic_b', lock: 'An exercise is here, if you want it.', text: (s) => `${capital(SUBJECT[s]!)} came up in a recent chat. You can come back to it, or leave it.` },
  ],
  tool_follow_up: [
    { id: 'tool_a', lock: 'A suggestion is here, if you want it.', text: (s) => `You tried ${SUBJECT[s]} recently. It is here if you want it again.` },
    { id: 'tool_b', lock: 'An exercise is here, if you want it.', text: (s) => `${capital(SUBJECT[s]!)} is still here. A few minutes is enough.` },
  ],
  onboarding: [
    { id: 'onboard_a', lock: 'A suggestion is here, if you want it.', text: () => 'There are short exercises here for breathing, journaling and winding down. Try one, or just talk.' },
    { id: 'onboard_b', lock: 'You can choose when you hear from us.', text: () => 'You can set the time for these, or turn them off, in Settings.' },
  ],
  routine: [
    { id: 'routine_a', lock: 'A few quiet minutes, if you want them.', text: () => 'A few quiet minutes, if you want them.' },
    { id: 'routine_b', lock: 'There is space here to write, if you want it.', text: () => 'If something from today is still on your mind, you can write it down here.' },
    { id: 'routine_c', lock: 'Two minutes, whenever suits.', text: () => 'A two-minute breathing exercise is ready when you are.' },
  ],
  welcome_back: [
    { id: 'welcome_a', lock: 'No catching up needed.', text: () => 'No catching up needed. The exercises are here whenever they are useful.' },
    { id: 'welcome_b', lock: 'Here if useful.', text: () => 'If a two-minute exercise would help today, it is here. You can turn these off in Settings.' },
  ],
  generic: [
    { id: 'generic_a', lock: 'Your reminder.', text: () => 'Your reminder, at the time you picked.' },
    { id: 'generic_b', lock: 'A reminder, at your chosen time.', text: () => 'A reminder to check in, if you want to.' },
    { id: 'generic_c', lock: 'You asked to hear from us around now.', text: () => 'It is the time you picked. Open if you want to.' },
  ],
};

/** Shown to the person under "Why am I seeing this?". */
const WHY: Record<Category, (subject: string) => string> = {
  requested_reminder: () => 'You set this reminder.',
  topic_follow_up: (s) => `You let us use chat topics, and ${SUBJECT[s]} came up in the last week.`,
  tool_follow_up: (s) => `You used ${SUBJECT[s]} in the last week.`,
  onboarding: () => 'You joined in the last week.',
  routine: () => 'You have used the app before and have not heard from us for a few days.',
  welcome_back: () => 'You have been away for two weeks or more. We send at most two of these.',
  generic: () => 'You chose this time. Personalisation is off.',
};

export function render(category: Category, template: Template, subject: string, discreet: boolean): Nudge {
  return {
    templateId: subject ? `${template.id}:${subject}` : template.id,
    category,
    title: discreet ? 'Reminder' : 'NudgeLab',
    lockBody: discreet ? 'You have a new notification.' : template.lock,
    inApp: template.text(subject),
    why: WHY[category](subject),
  };
}
