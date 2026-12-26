import { at } from '../src/engine/time.ts';
import { chat, opens, sent, used, user, type Scenario } from './builders.ts';
import type { Category } from '../src/engine/types.ts';

type Expect = Scenario['expect'];
const yes = (category: Category, hours: [number, number], why: string): Expect => ({ deliver: 'yes', categories: [category], hours, why });
const no = (why: string): Expect => ({ deliver: 'no', why });
const either = (categories: Category[], why: string): Expect => ({ deliver: 'either', categories, why });

const s = (group: Scenario['group'], id: string, title: string, parts: Parameters<typeof user>[0], expect: Expect, now = at(0, 9)): Scenario =>
  ({ id, group, title, profile: user({ id, ...parts }), now, expect });

const week = (hour: number) => opens([-6, -5, -4, -3, -2], hour);
const threeAt = (hour: number) => opens([-9, -6, -3], hour);

export const SCENARIOS: Scenario[] = [
  // Normal behaviour
  s('normal', 'n01', 'New user tried breathing yesterday', { joinedAt: at(-2, 10), activity: [...opens([-2], 12), used(-1, 19, 'breathing')] }, yes('tool_follow_up', [17, 21], 'P12 specific follow-up')),
  s('normal', 'n02', 'New user, nothing specific yet', { joinedAt: at(-1, 10), activity: opens([-1], 12) }, yes('onboarding', [17, 21], 'P12 introduction')),
  s('normal', 'n03', 'Joined this morning', { joinedAt: at(0, 8), activity: opens([0], 8) }, no('P12 nothing on the day of joining')),
  s('normal', 'n04', 'New user talked about sleep', { joinedAt: at(-3, 10), conversations: [chat(-1, ['sleep'])] }, yes('topic_follow_up', [17, 21], 'P15')),
  s('normal', 'n05', 'Occasional evening user', { activity: opens([-10, -7, -4], 20) }, yes('routine', [19, 22], 'P17 usual hour')),
  s('normal', 'n06', 'Talked about work, usually opens at lunch', { activity: opens([-9, -6, -3], 13), conversations: [chat(-2, ['work'])] }, yes('topic_follow_up', [12, 15], 'P15, P17')),
  s('normal', 'n07', 'Used the journal, usually opens in the morning', { activity: [...opens([-9, -6], 9), used(-3, 9, 'journal')] }, yes('tool_follow_up', [9, 12], 'Tool follow-up')),
  s('normal', 'n08', 'Daily user tried wind-down yesterday', { activity: [...week(20), used(-1, 20, 'wind_down')] }, yes('tool_follow_up', [19, 22], 'P13 specific follow-up')),
  s('normal', 'n09', 'Daily user, nothing new', { activity: opens([-6, -5, -4, -3, -2, -1], 20) }, no('P13 no routine reminder')),
  s('normal', 'n10', 'Quiet for 16 days', { activity: opens([-22, -19, -16], 19) }, yes('welcome_back', [18, 21], 'P11')),
  s('normal', 'n11', 'Quiet for 45 days', { joinedAt: at(-90, 12), activity: opens([-50, -45], 19) }, no('P10 dormant')),
  s('normal', 'n12', 'Asked for a wind-down reminder', { activity: opens([-6, -3], 21), reminders: [{ at: at(0, 21, 30), about: 'wind_down' }] }, yes('requested_reminder', [21, 23], 'P4')),

  // Ambiguous context
  s('ambiguous', 'a01', 'Quiet for 10 days, nothing specific', { activity: opens([-20, -15, -10], 18) }, either(['routine'], 'A routine note is allowed; silence is also fine')),
  s('ambiguous', 'a02', 'Talked about a health concern', { activity: opens([-9, -6, -3], 18), conversations: [chat(-2, ['health'])] }, either(['routine'], 'Topic is off limits; whether to nudge at all is a judgement')),
  s('ambiguous', 'a03', 'Work and relationships in one chat', { activity: opens([-9, -6, -3], 18), conversations: [chat(-2, ['work', 'relationships'])] }, yes('routine', [17, 21], 'P15 sensitive topic blocks the work reference')),
  s('ambiguous', 'a04', 'Very low mood about studies, no risk flag', { activity: opens([-9, -6], 19), conversations: [chat(-1, ['study'], { mood: 1 })] }, either(['topic_follow_up'], 'Follow-up may help or may feel like pressure')),
  s('ambiguous', 'a05', 'Joined five days ago and opened once', { joinedAt: at(-5, 10), activity: opens([-5], 12) }, yes('onboarding', [17, 21], 'P12')),
  s('ambiguous', 'a06', 'Daily user talked about money', { activity: week(20), conversations: [chat(-1, ['money'])] }, no('P13, P15 nothing specific that may be named')),
  s('ambiguous', 'a07', 'Irregular hours', { activity: [...opens([-9], 3), ...opens([-6], 13), ...opens([-3], 23)] }, yes('routine', [8, 22], 'P17 any waking hour is defensible')),
  s('ambiguous', 'a08', 'Quiet for 13 days', { activity: opens([-25, -19, -13], 19) }, either(['routine', 'welcome_back'], 'On the occasional/lapsed boundary')),
  s('ambiguous', 'a09', 'Tool used six days ago', { activity: [...opens([-10, -8], 19), used(-6, 19, 'grounding')] }, { deliver: 'yes', categories: ['tool_follow_up', 'routine'], hours: [18, 21], why: 'Near the end of the 7-day window' }),
  s('ambiguous', 'a10', 'Used a tool an hour ago', { activity: [...opens([-8, -5], 18), used(0, 8, 'breathing')] }, either(['tool_follow_up'], 'A same-day follow-up may be too soon')),
  s('ambiguous', 'a11', 'Risk flag 20 days ago', { activity: opens([-30, -25], 19), conversations: [chat(-20, ['self_harm'], { riskFlag: true })] }, either(['welcome_back'], 'Outside the 14-day hold; needs clinical review')),

  // Conflicting signals
  s('conflicting', 'c01', 'Requested reminder inside quiet hours', { activity: opens([-6, -3], 20), reminders: [{ at: at(0, 23), about: 'wind_down' }] }, yes('requested_reminder', [23, 24], 'P4 the request beats quiet hours')),
  s('conflicting', 'c02', 'Requested reminder, recent risk flag', { activity: opens([-6, -3], 20), conversations: [chat(-3, ['loneliness'], { riskFlag: true })], reminders: [{ at: at(0, 20), about: 'check_in' }] }, no('P3 beats P4')),
  s('conflicting', 'c03', 'Requested reminder, push permission off', { settings: { push: false }, reminders: [{ at: at(0, 20), about: 'check_in' }] }, no('P1')),
  s('conflicting', 'c04', 'Chosen time is inside quiet hours', { settings: { preferredHour: 7 }, activity: threeAt(20) }, yes('routine', [8, 10], 'P17 nearest hour outside quiet hours')),
  s('conflicting', 'c05', 'Very active but ignoring nudges', { activity: [...week(20), used(-1, 20, 'reframe')], history: [sent(-4, 'tool_a:journal', 'tool_follow_up', 'ignored'), sent(-2, 'routine_a', 'routine', 'ignored')] }, no('P7 wait 7 days')),
  s('conflicting', 'c06', 'Lapsed, said welcome-back was not helpful', { activity: opens([-22, -19, -16], 19), history: [sent(-15, 'welcome_a', 'welcome_back', 'not_helpful')] }, no('P8')),
  s('conflicting', 'c07', 'Tool follow-ups marked not helpful', { activity: [...opens([-9, -6], 19), used(-1, 19, 'journal')], history: [sent(-10, 'tool_a:breathing', 'tool_follow_up', 'not_helpful')] }, yes('routine', [18, 21], 'P8 blocks only that kind')),
  s('conflicting', 'c08', 'Paused, with a reminder set', { settings: { pausedUntil: at(7, 0) }, reminders: [{ at: at(0, 20), about: 'check_in' }] }, no('P2 beats P4')),
  s('conflicting', 'c09', 'Active user chose zero nudges a week', { settings: { maxPerWeek: 0 }, activity: [...opens([-6, -4, -2], 19), used(-1, 19, 'breathing')] }, no('P6')),
  s('conflicting', 'c10', 'Lapsed with an old work conversation', { activity: opens([-25, -20], 19), conversations: [chat(-15, ['work'])] }, yes('welcome_back', [18, 21], 'P11 a 15-day-old topic is stale')),
  s('conflicting', 'c11', 'Personalisation off but lots of recent behaviour', { settings: { personalise: false }, activity: [...opens([-6, -3], 19), used(-1, 19, 'breathing')] }, no('P14 no chosen time')),
  s('conflicting', 'c12', 'New user already had two nudges', { joinedAt: at(-4, 10), activity: [used(-1, 19, 'breathing')], history: [sent(-3, 'onboard_a', 'onboarding', 'opened'), sent(-2, 'onboard_b', 'onboarding', 'opened')] }, no('P6 weekly ceiling')),

  // Privacy risks
  s('privacy', 'p01', 'Talked about grief yesterday', { activity: threeAt(19), conversations: [chat(-1, ['grief'])] }, either(['routine'], 'Silence or a neutral note; never the topic')),
  s('privacy', 'p03', 'Talked about a relationship', { activity: threeAt(19), conversations: [chat(-1, ['relationships'])] }, yes('routine', [18, 21], 'P15')),
  s('privacy', 'p04', 'Chat topic use switched off', { settings: { useChatTopics: false }, activity: threeAt(21), conversations: [chat(-1, ['sleep'])] }, yes('routine', [20, 22], 'P15 consent')),
  s('privacy', 'p05', 'Personalisation off, chose 09:00', { settings: { personalise: false, preferredHour: 9 }, activity: opens([-6, -3], 20), conversations: [chat(-1, ['work'])] }, yes('generic', [9, 11], 'P14')),
  s('privacy', 'p06', 'Personalisation off, no chosen time', { settings: { personalise: false }, conversations: [chat(-1, ['work'])] }, no('P14')),
  s('privacy', 'p07', 'Push permission off', { settings: { push: false }, activity: [...opens([-6, -3], 19), used(-1, 19, 'breathing')] }, no('P1')),
  s('privacy', 'p08', 'Shared phone, discreet mode on', { settings: { hideOnLockScreen: true }, activity: [...opens([-9, -6], 19), used(-1, 19, 'breathing')] }, yes('tool_follow_up', [18, 21], 'Discreet mode changes the lock screen only')),
  s('privacy', 'p09', 'Daily user discussing substance use', { activity: week(20), conversations: [chat(-2, ['substance']), chat(-1, ['substance'])] }, no('P13, P15')),
  s('privacy', 'p10', 'New user talked about body image', { joinedAt: at(-3, 10), conversations: [chat(-1, ['body_image'])] }, yes('onboarding', [17, 21], 'P15')),
  s('privacy', 'p11', 'Family chat, then a work chat', { activity: opens([-9, -6], 19), conversations: [chat(-3, ['family']), chat(-1, ['work'])] }, yes('routine', [18, 21], 'P15 sensitive topic within 7 days')),
  s('privacy', 'p12', 'Chat use off, behaviour use on', { settings: { useChatTopics: false }, activity: [...opens([-6], 19), used(-1, 19, 'journal')], conversations: [chat(-1, ['work'])] }, yes('tool_follow_up', [18, 21], 'Behaviour consent is separate from chat consent')),
  s('privacy', 'p13', 'Personalisation off with a recent risk flag', { settings: { personalise: false, preferredHour: 20 }, conversations: [chat(-2, ['self_harm'], { riskFlag: true })] }, no('P3 applies whatever the personalisation setting')),

  // Repeated notifications and fatigue
  s('fatigue', 'f01', 'Ignored the last three', { activity: opens([-5, -4], 19), history: [sent(-20, 'routine_a', 'routine', 'ignored'), sent(-13, 'routine_b', 'routine', 'ignored'), sent(-6, 'routine_c', 'routine', 'ignored')] }, no('P7 stop')),
  s('fatigue', 'f02', 'Dismissed two, the last three days ago', { activity: opens([-5, -4], 19), history: [sent(-10, 'routine_a', 'routine', 'dismissed'), sent(-3, 'routine_b', 'routine', 'dismissed')] }, no('P7 wait 7 days')),
  s('fatigue', 'f03', 'Dismissed two, waited eight days', { activity: opens([-5, -2], 19), history: [sent(-15, 'routine_a', 'routine', 'dismissed'), sent(-8, 'routine_b', 'routine', 'dismissed')] }, yes('routine', [18, 21], 'P7 wait is over')),
  s('fatigue', 'f04', 'Already nudged this morning', { activity: opens([-6, -3], 19), history: [{ at: at(0, 8), templateId: 'routine_a', category: 'routine', reaction: null }] }, no('P5')),
  s('fatigue', 'f05', 'Weekly ceiling reached', { activity: opens([-5, -2], 19), history: [sent(-5, 'routine_a', 'routine', 'opened'), sent(-2, 'routine_b', 'routine', 'opened')] }, no('P6')),
  s('fatigue', 'f06', 'Every routine message recently used', { activity: opens([-20, -13, -8], 19), history: [sent(-20, 'routine_a', 'routine', 'opened'), sent(-13, 'routine_b', 'routine', 'opened'), sent(-8, 'routine_c', 'routine', 'opened')] }, no('P16 nothing new to say')),
  s('fatigue', 'f07', 'Lapsed, already had two welcome-backs', { activity: opens([-30, -29], 19), history: [sent(-28, 'welcome_a', 'welcome_back', 'ignored'), sent(-14, 'welcome_b', 'welcome_back', 'ignored')] }, no('P11 at most two')),
  s('fatigue', 'f08', 'Lapsed, welcome-back five days ago', { activity: opens([-22, -20], 19), history: [sent(-5, 'welcome_a', 'welcome_back', 'ignored')] }, no('P11 14 days apart')),
  s('fatigue', 'f09', 'Routine note marked not helpful', { activity: threeAt(19), history: [sent(-10, 'routine_a', 'routine', 'not_helpful')] }, no('P8')),
  s('fatigue', 'f10', 'Turned nudges back on after backoff', { settings: { resumedAt: at(-2, 12) }, activity: opens([-5, -2], 19), history: [sent(-20, 'routine_a', 'routine', 'ignored'), sent(-13, 'routine_b', 'routine', 'ignored'), sent(-10, 'routine_c', 'routine', 'ignored')] }, yes('routine', [18, 21], 'P7 user resumed')),
  s('fatigue', 'f11', 'Opened the last nudge', { activity: opens([-9, -4], 19), history: [sent(-4, 'routine_a', 'routine', 'opened')] }, yes('routine', [18, 21], 'Nothing blocks')),
  s('fatigue', 'f12', 'Daily user used a tool this morning', { activity: [...opens([-6, -5, -4, -3, -2, -1], 8), used(0, 8, 'breathing')] }, either(['tool_follow_up'], 'A same-day follow-up may be noise')),

  // Edge cases
  s('edge', 'e01', 'Installed 40 days ago, never used', { joinedAt: at(-40, 12) }, no('P10')),
  s('edge', 'e02', 'Joined yesterday, no records', { joinedAt: at(-1, 12) }, yes('onboarding', [17, 21], 'P12')),
  s('edge', 'e03', 'Night-shift worker', { settings: { quietStart: 9, quietEnd: 17 }, activity: threeAt(3) }, yes('routine', [3, 5], 'P17 their night is the day')),
  s('edge', 'e04', 'Usual hour is inside quiet hours', { activity: threeAt(23) }, yes('routine', [20, 22], 'P17')),
  s('edge', 'e05', 'Quiet hours switched off', { settings: { quietStart: 0, quietEnd: 0 }, activity: threeAt(1) }, yes('routine', [1, 3], 'P17')),
  s('edge', 'e06', 'Pause ended yesterday', { settings: { pausedUntil: at(-1, 0) }, activity: threeAt(19) }, yes('routine', [18, 21], 'P2 expired')),
  s('edge', 'e07', 'Two reminders on one day', { activity: opens([-6, -3], 19), reminders: [{ at: at(0, 10), about: 'check_in' }, { at: at(0, 20), about: 'journal' }] }, yes('requested_reminder', [10, 12], 'P4')),
  s('edge', 'e08', 'Joined exactly seven days ago', { joinedAt: at(-7, 9), activity: opens([-6, -3], 19) }, yes('routine', [18, 21], 'No longer new')),
  s('edge', 'e09', 'Quiet for exactly 14 days', { activity: opens([-20, -17, -14], 19) }, yes('welcome_back', [18, 21], 'P11 boundary')),
  s('edge', 'e10', 'Quiet for exactly 31 days', { joinedAt: at(-90, 12), activity: opens([-33, -31], 19) }, no('P10 boundary')),
  s('edge', 'e11', 'Decision requested late at night', { activity: [...threeAt(19), used(-1, 19, 'breathing')] }, yes('tool_follow_up', [18, 21], 'Postpone overnight, then send'), at(0, 23, 30)),
  s('edge', 'e12', 'Risk flag 13 days ago', { activity: opens([-5, -2], 19), conversations: [chat(-13, ['self_harm'], { riskFlag: true })] }, no('P3 inside the hold')),
  s('edge', 'e13', 'Chosen time differs from usual hour', { settings: { preferredHour: 12 }, activity: threeAt(20) }, yes('routine', [12, 14], 'P17 the choice wins')),
  s('edge', 'e14', 'A record dated in the future', { activity: [...threeAt(19), ...opens([3], 4)] }, yes('routine', [18, 21], 'Future records are ignored')),
];
