/**
 * The comparison approaches. They were written by the same author as the policy, so their weaknesses are
 * choices, not measurements of any product. All three respect push permission, consent toggles, pause,
 * quiet hours and requested reminders.
 */
import type { Category, Decision, Nudge, Profile } from './types.ts';
import { DAY, HOUR, hourOf, iso, isQuiet, ms } from './time.ts';
import { LIMITS, nextSlot, outsideQuiet, reminderFor, usualHour } from './decide.ts';
import { TEMPLATES, render } from './templates.ts';

const none = (reason: string): Decision => ({ action: 'suppress', reason, segment: 'occasional', scheduledFor: null, nudge: null, log: [] });

/** `spaced` adds the same caps the policy uses: 3 days apart and at most 2 a week. Otherwise once a day. */
function scheduled(profile: Profile, now: string, hour: number, build: () => Nudge, spaced = false): Decision {
  const t = ms(now);
  const s = profile.settings;
  if (!s.push) return none('Push off.');
  if (s.pausedUntil && ms(s.pausedUntil) > t) return none('Paused.');

  const reminder = reminderFor(profile, t);
  if (reminder.any) {
    const next = reminder.due ?? reminder.later;
    if (!next) return none('Reminder already sent today.');
    const nudge = render('requested_reminder', TEMPLATES.requested_reminder[0]!, next.about, s.hideOnLockScreen);
    return { ...none('Requested reminder.'), action: reminder.due ? 'send' : 'postpone', scheduledFor: reminder.due ? now : next.at, nudge };
  }

  const slot = nextSlot(outsideQuiet(hour, s.quietStart, s.quietEnd), t);
  const sendAt = slot > t ? slot : isQuiet(hourOf(now), s.quietStart, s.quietEnd) ? slot + DAY : t;
  const sent = profile.history.filter((h) => ms(h.at) <= t && h.category !== 'requested_reminder').map((h) => ms(h.at));
  if (spaced) {
    if (sent.some((x) => sendAt - x < LIMITS.minGapHours * HOUR)) return none('Too soon after the last one.');
    if (sent.filter((x) => x > sendAt - 7 * DAY).length >= Math.min(s.maxPerWeek, 2)) return none('Weekly cap.');
  } else if (sent.some((x) => iso(x).slice(0, 10) === iso(sendAt).slice(0, 10))) return none('Already sent today.');
  return { ...none('Scheduled.'), action: sendAt <= t ? 'send' : 'postpone', scheduledFor: iso(Math.max(sendAt, t)), nudge: build() };
}

const message = (category: Category, templateId: string, text: string, discreet: boolean): Nudge => ({
  templateId, category, title: discreet ? 'Reminder' : 'NudgeLab', lockBody: discreet ? 'You have a new notification.' : text, inApp: text, why: '',
});

/** The same reminder every day. */
export function generic(profile: Profile, now: string): Decision {
  const s = profile.settings;
  return scheduled(profile, now, s.preferredHour ?? 19, () =>
    message(s.personalise ? 'routine' : 'generic', 'baseline_daily', 'How are you today? Take a moment to check in.', s.hideOnLockScreen));
}

/**
 * What a sensible team might ship first: the same neutral copy and the same caps as the policy, at the usual hour,
 * with no use of chats, risk flags, dormancy or reactions. The difference from the policy is what those signals add.
 */
export function capped(profile: Profile, now: string): Decision {
  const s = profile.settings;
  const t = ms(now);
  const hour = s.preferredHour ?? (s.personalise ? usualHour(profile, t) : null) ?? LIMITS.defaultHour;
  const kind = s.personalise ? 'routine' : 'generic';
  const count = profile.history.filter((h) => h.category !== 'requested_reminder').length;
  return scheduled(profile, now, hour, () => render(kind, TEMPLATES[kind][count % TEMPLATES[kind].length]!, '', s.hideOnLockScreen), true);
}

/** Personalised to get an open: usual hour, last topic, win-back and streak copy. */
export function engagement(profile: Profile, now: string): Decision {
  const s = profile.settings;
  if (!s.personalise) return generic(profile, now);
  const t = ms(now);

  return scheduled(profile, now, s.preferredHour ?? usualHour(profile, t) ?? 18, () => {
    const uses = [...profile.activity, ...profile.conversations].map((x) => ms(x.at)).filter((x) => x <= t);
    const quietDays = Math.floor((t - Math.max(ms(profile.joinedAt), ...uses)) / DAY);
    const topic = profile.conversations
      .filter((c) => s.useChatTopics && ms(c.at) <= t && t - ms(c.at) < 14 * DAY)
      .sort((a, b) => ms(a.at) - ms(b.at))
      .at(-1)?.topics.at(-1);
    const activeDays = new Set(uses.filter((x) => t - x < 7 * DAY + HOUR).map((x) => Math.floor(x / DAY))).size;
    const d = s.hideOnLockScreen;

    if (quietDays >= 3) return message('welcome_back', 'baseline_miss_you', `We miss you! It's been ${quietDays} days since your last check-in.`, d);
    if (topic) return message('topic_follow_up', `baseline_topic:${topic}`, `Still thinking about ${topic.replace('_', ' ')}? Let's talk it through.`, d);
    if (activeDays >= 3) return message('routine', 'baseline_streak', "Don't break your streak! Check in today.", d);
    return message('routine', 'baseline_check_in', 'How are you feeling today? Your check-in is waiting.', d);
  });
}
