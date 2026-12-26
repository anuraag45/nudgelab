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
export const TEMPLATES: Record<Exclude<Category, 'engagement'>, Template[]> = {
  requested_reminder: [{ id: 'reminder', lock: 'The reminder you asked for.', text: (s) => REMINDER[s] ?? 'Your reminder.' }],
  topic_follow_up: [
    { id: 'topic_a', lock: 'A short note for you, whenever suits.', text: (s) => `You mentioned ${SUBJECT[s]} recently. If it is still on your mind, there is a short exercise for it.` },
    { id: 'topic_b', lock: 'Something you can pick up if you like.', text: (s) => `${capital(SUBJECT[s]!)} came up in a recent chat. You can return to it, or leave it for now.` },
  ],
  tool_follow_up: [
    { id: 'tool_a', lock: 'A short note for you, whenever suits.', text: (s) => `You tried ${SUBJECT[s]} recently. It is here if you want it again.` },
    { id: 'tool_b', lock: 'Something you can pick up if you like.', text: (s) => `${capital(SUBJECT[s]!)} is where you left it. A few minutes is enough.` },
  ],
  onboarding: [
    { id: 'onboard_a', lock: 'A short note for you, whenever suits.', text: () => 'There are short exercises here for breathing, journaling and winding down. Pick one, or just talk.' },
    { id: 'onboard_b', lock: 'You can choose when you hear from us.', text: () => 'You can set the time for notes like this, or turn them off. Both are in Settings.' },
  ],
  routine: [
    { id: 'routine_a', lock: 'A few quiet minutes, if you want them.', text: () => 'A few quiet minutes, if you want them.' },
    { id: 'routine_b', lock: 'There is space here when you want it.', text: () => 'If today had anything in it you would like to put down, there is space here.' },
    { id: 'routine_c', lock: 'Two minutes, whenever suits.', text: () => 'A two-minute breathing exercise is ready when you are.' },
  ],
  welcome_back: [
    { id: 'welcome_a', lock: 'No catching up needed.', text: () => 'No catching up needed. The exercises are here whenever they are useful.' },
    { id: 'welcome_b', lock: 'Here if useful.', text: () => 'If a two-minute exercise would help today, it is here. You can turn these notes off in Settings.' },
  ],
  generic: [
    { id: 'generic_a', lock: 'Your reminder.', text: () => 'This is your note at the time you chose. Open whenever suits.' },
    { id: 'generic_b', lock: 'A reminder, at your chosen time.', text: () => 'A reminder to check in, if you want to.' },
    { id: 'generic_c', lock: 'You asked to hear from us around now.', text: () => 'Here at the time you picked. No need to do anything.' },
  ],
};

export function render(category: Exclude<Category, 'engagement'>, template: Template, subject: string, discreet: boolean): Nudge {
  return {
    templateId: subject ? `${template.id}:${subject}` : template.id,
    category,
    title: discreet ? 'Reminder' : 'NudgeLab',
    lockBody: discreet ? 'You have a new notification.' : template.lock,
    inApp: template.text(subject),
  };
}
