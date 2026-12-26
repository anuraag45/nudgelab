import type { Category, Check, Decision, Profile, Segment, Topic } from './types.ts';
import { DAY, HOUR, hourOf, iso, isQuiet, ms } from './time.ts';
import { NAMEABLE_TOPICS, SENSITIVE_TOPICS, TEMPLATES, render } from './templates.ts';

/** Thresholds from docs/PRD.md. All are assumptions until tested with real data. */
export const LIMITS = {
  safetyHoldDays: 14, minGapHours: 72, recentUseHours: 4, windowHours: 2, repeatDays: 21,
  notHelpfulDays: 30, backoffWaitDays: 7, welcomeGapDays: 14, maxWelcomes: 2, defaultHour: 18, sleepLeadHours: 4,
  weekly: { new: 2, daily: 2, occasional: 2, lapsed: 1, dormant: 0 } as Record<Segment, number>,
};

const dayNo = (t: number) => Math.floor(t / DAY);
const daysBetween = (from: number, to: number) => dayNo(to) - dayNo(from);
const until = <T extends { at: string }>(xs: T[], t: number) => xs.filter((x) => ms(x.at) <= t);
const byTime = (a: { at: string }, b: { at: string }) => ms(a.at) - ms(b.at);
const dayWord = (days: number) => (days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`);

/** A reminder the user set: due now, still to come today, or already done for today. */
export function reminderFor(profile: Profile, t: number) {
  const open = (r: { at: string }) => t >= ms(r.at) && t < ms(r.at) + LIMITS.windowHours * HOUR;
  const today = profile.reminders.filter((r) => dayNo(ms(r.at)) === dayNo(t) || open(r)).sort(byTime);
  const done = (r: { at: string }) => until(profile.history, t).some((h) => h.category === 'requested_reminder' && ms(h.at) >= ms(r.at));
  return { due: today.find((r) => open(r) && !done(r)), later: today.find((r) => ms(r.at) > t), any: today.length > 0 };
}

/** Nearest hour outside quiet hours, preferring the earlier one on a tie. */
export function outsideQuiet(hour: number, start: number, end: number): number {
  for (let d = 0; d < 24; d++) {
    for (const h of [(hour - d + 24) % 24, (hour + d) % 24]) if (!isQuiet(h, start, end)) return h;
  }
  return hour;
}

/** The send window that is open at `t`, or else the next one. */
export function nextSlot(hour: number, t: number): number {
  const today = dayNo(t) * DAY + hour * HOUR;
  if (t < today - DAY + LIMITS.windowHours * HOUR) return today - DAY;
  return t < today + LIMITS.windowHours * HOUR ? today : today + DAY;
}

export function usualHour(profile: Profile, t: number): number | null {
  const hours = until(profile.activity, t)
    .filter((a) => ms(a.at) >= t - 28 * DAY)
    .map((a) => hourOf(a.at))
    .sort((a, b) => a - b);
  return hours.length >= 3 ? hours[Math.floor(hours.length / 2)]! : null;
}

export function decide(profile: Profile, now: string): Decision {
  const t = ms(now);
  const s = profile.settings;
  const activity = until(profile.activity, t);
  const chats = until(profile.conversations, t).sort(byTime);
  const nudges = until(profile.history, t).filter((h) => h.category !== 'requested_reminder').sort(byTime);
  const uses = [...activity, ...chats].map((x) => ms(x.at));
  const lastActive = Math.max(ms(profile.joinedAt), ...uses);
  const resumed = s.resumedAt ? ms(s.resumedAt) : 0;
  const log: Check[] = [];

  const segmentAt = (time: number): Segment => {
    if (daysBetween(ms(profile.joinedAt), time) < 7) return 'new';
    const quiet = daysBetween(lastActive, time);
    if (quiet > 30) return 'dormant';
    if (quiet >= 14) return 'lapsed';
    const activeDays = new Set(uses.map(dayNo).filter((d) => dayNo(time) - d >= 1 && dayNo(time) - d <= 7));
    return activeDays.size >= 5 ? 'daily' : 'occasional';
  };
  let segment = segmentAt(t);

  const note = (rule: string, label: string, outcome: Check['outcome'], detail: string) => log.push({ rule, label, outcome, detail });
  const stop = (rule: string, label: string, detail: string): Decision => {
    note(rule, label, 'stop', detail);
    return { action: 'suppress', reason: detail, segment, scheduledFor: null, nudge: null, log };
  };

  if (!s.push) return stop('P1', 'Push permission', 'Push notifications are turned off.');
  note('P1', 'Push permission', 'pass', 'Allowed.');

  if (s.pausedUntil && ms(s.pausedUntil) > t) return stop('P2', 'Pause', `Paused until ${s.pausedUntil.replace('T', ' ')}.`);
  note('P2', 'Pause', 'pass', 'Not paused.');

  // The hold never lapses by time alone: someone who has not come back since the flag gets no automated message.
  const flagged = chats.findLast((c) => c.riskFlag);
  const cameBack = flagged && uses.some((u) => dayNo(u) > dayNo(ms(flagged.at)));
  if (flagged && (daysBetween(ms(flagged.at), t) <= LIMITS.safetyHoldDays || !cameBack)) {
    const held = profile.reminders.some((r) => dayNo(ms(r.at)) === dayNo(t)) ? ' The reminder set for today is held too.' : '';
    return stop('P3', 'Safety hold', `A conversation was flagged for risk. No automated nudges for at least ${LIMITS.safetyHoldDays} days, and not until they come back on their own.${held}`);
  }
  note('P3', 'Safety hold', 'pass', 'No active hold.');

  const reminder = reminderFor(profile, t);
  if (reminder.any) {
    const next = reminder.due ?? reminder.later;
    if (!next) return stop('P4', 'Requested reminder', 'Today already has a reminder you set. Nothing else today.');
    const nudge = render('requested_reminder', TEMPLATES.requested_reminder[0]!, next.about, s.hideOnLockScreen);
    note('P4', 'Requested reminder', reminder.due ? 'pass' : 'defer', `A reminder was set for ${next.at.slice(11)}.`);
    return {
      action: reminder.due ? 'send' : 'postpone', reason: reminder.due ? 'You asked for this reminder.' : `Waiting for the reminder time, ${next.at.slice(11)}.`,
      segment, scheduledFor: reminder.due ? now : next.at, nudge, log,
    };
  }
  note('P4', 'Requested reminder', 'pass', 'None set for today.');

  const dormant = () => stop('P5', 'Dormant', 'No activity for over 30 days. Silence, with no goodbye message.');
  if (segment === 'dormant') return dormant();

  if (!s.personalise && s.preferredHour === null) {
    return stop('P6', 'Personalisation off', 'Personalisation is off and no time was chosen, so there is nothing to send.');
  }
  if (!s.personalise) note('P6', 'Personalisation off', 'pass', 'Neutral reminder only, at your chosen time.');

  // Timing (P7)
  const learned = s.personalise ? usualHour(profile, t) : null;
  const wanted = s.preferredHour ?? learned ?? LIMITS.defaultHour;
  const hour = outsideQuiet(wanted, s.quietStart, s.quietEnd);
  const slot = nextSlot(hour, t);
  let sendAt = slot > t ? slot : isQuiet(hourOf(now), s.quietStart, s.quietEnd) ? slot + DAY : t;
  const source = s.preferredHour !== null ? 'your chosen time' : learned !== null ? 'your usual time' : 'the default';
  note('P7', 'Timing', 'pass', `${String(hour).padStart(2, '0')}:00, ${source}${hour !== wanted ? `, moved out of quiet hours from ${wanted}:00` : ''}.`);

  // Recent use (P8) only moves the time. With personalisation off, behaviour is not consulted.
  if (s.personalise) {
    const lastUse = Math.max(0, ...uses);
    if (sendAt - lastUse < LIMITS.recentUseHours * HOUR) {
      const later = lastUse + LIMITS.recentUseHours * HOUR;
      const sameWindow = later < slot + LIMITS.windowHours * HOUR && !isQuiet(hourOf(iso(later)), s.quietStart, s.quietEnd);
      sendAt = sameWindow ? later : slot + DAY;
      note('P8', 'Recent use', 'defer', `The app was used less than ${LIMITS.recentUseHours} hours earlier, so this waits.`);
    } else note('P8', 'Recent use', 'pass', 'Not in use just before.');
  }

  segment = segmentAt(sendAt);
  if (segment === 'dormant') return dormant();

  const last = nudges.at(-1);
  if (last && sendAt - ms(last.at) < LIMITS.minGapHours * HOUR) return stop('P9', 'Spacing', 'The last nudge was less than 3 days ago.');
  note('P9', 'Spacing', 'pass', 'Nothing sent in the last 3 days.');

  const limit = Math.min(s.maxPerWeek, LIMITS.weekly[segment]);
  const thisWeek = nudges.filter((h) => ms(h.at) > sendAt - 7 * DAY).length;
  if (thisWeek >= limit) {
    return stop('P10', 'Weekly limit', s.maxPerWeek === 0 ? 'You turned suggestions off. Reminders you set still arrive.' : `${thisWeek} sent in the last 7 days. The limit here is ${limit}.`);
  }
  note('P10', 'Weekly limit', 'pass', `${thisWeek} of ${limit} used.`);

  const reacted = nudges.filter((h) => h.reaction !== null && ms(h.at) > resumed);
  let unopened = 0;
  while (unopened < reacted.length && reacted[reacted.length - 1 - unopened]!.reaction !== 'opened') unopened++;
  if (unopened >= 3) return stop('P11', 'Backoff', 'The last 3 nudges were not opened. Stopped until you turn them back on.');
  if (unopened === 2 && sendAt - ms(reacted.at(-1)!.at) < LIMITS.backoffWaitDays * DAY) {
    return stop('P11', 'Backoff', `The last 2 nudges were not opened. Waiting ${LIMITS.backoffWaitDays} days.`);
  }
  note('P11', 'Backoff', 'pass', `${unopened} unopened in a row.`);

  if (s.personalise) {
    if (segment === 'lapsed') {
      const welcomes = nudges.filter((h) => h.category === 'welcome_back');
      if (welcomes.filter((h) => ms(h.at) > lastActive).length >= LIMITS.maxWelcomes) return stop('P12', 'Lapsed', 'Two welcome-back notes already sent. No more until you return.');
      const prev = welcomes.at(-1);
      if (prev && sendAt - ms(prev.at) < LIMITS.welcomeGapDays * DAY) return stop('P12', 'Lapsed', 'A welcome-back note went out less than 14 days ago.');
      note('P12', 'Lapsed', 'pass', 'A welcome-back note is allowed.');
    }
    if (segment === 'new' && daysBetween(ms(profile.joinedAt), sendAt) === 0) return stop('P13', 'First day', 'Nothing is sent on the day someone joins.');
  }

  // Content
  const recent = (x: { at: string }) => daysBetween(ms(x.at), sendAt) <= 7;
  // One follow-up per new thing: a chat or exercise already followed up is not raised again.
  const lastFollowUp = Math.max(0, ...nudges.filter((h) => h.category === 'topic_follow_up' || h.category === 'tool_follow_up').map((h) => ms(h.at)));
  const fresh = (x: { at: string }) => recent(x) && ms(x.at) > lastFollowUp;
  // Sleep content only makes sense in the run-up to the person's quiet time.
  const hoursToQuiet = (s.quietStart - hourOf(iso(sendAt)) + 24) % 24;
  const evening = s.quietStart === s.quietEnd || (hoursToQuiet >= 1 && hoursToQuiet <= LIMITS.sleepLeadHours);
  const timely = (subject: string) => evening || (subject !== 'sleep' && subject !== 'wind_down');

  const candidates: { kind: Category; subject: string }[] = [];
  if (!s.personalise) {
    candidates.push({ kind: 'generic', subject: '' });
  } else if (segment === 'lapsed') {
    candidates.push({ kind: 'welcome_back', subject: '' });
  } else {
    const sensitive = chats.filter(recent).some((c) => c.topics.some((x) => SENSITIVE_TOPICS.includes(x)));
    const topic: Topic | undefined = chats.filter(fresh).flatMap((c) => c.topics).findLast((x) => NAMEABLE_TOPICS.includes(x) && timely(x));
    if (!s.useChatTopics) note('P14', 'Chat topic', 'pass', 'Chat topic use is off. Chats are not used for content.');
    else if (sensitive) note('P14', 'Chat topic', 'pass', 'A sensitive subject came up recently, so no chat topic is mentioned.');
    else if (topic) {
      candidates.push({ kind: 'topic_follow_up', subject: topic });
      note('P14', 'Chat topic', 'pass', `"${topic}" can be mentioned after unlock.`);
    } else note('P14', 'Chat topic', 'pass', 'No new topic that can be named at this hour.');

    const tool = activity.filter((a) => a.tool && fresh(a) && timely(a.tool)).sort(byTime).at(-1)?.tool;
    if (tool) candidates.push({ kind: 'tool_follow_up', subject: tool });
    if (segment === 'new') candidates.push({ kind: 'onboarding', subject: '' });
    if (segment === 'occasional') candidates.push({ kind: 'routine', subject: '' });
    if (candidates.length === 0) return stop('P15', 'Daily user', 'Already using the app daily and nothing specific to follow up.');
  }

  const rejected = new Set(nudges.filter((h) => h.reaction === 'not_helpful' && sendAt - ms(h.at) < LIMITS.notHelpfulDays * DAY).map((h) => h.category));
  const allowed = candidates.filter((c) => !rejected.has(c.kind));
  if (allowed.length === 0) return stop('P16', 'Your feedback', 'You marked this kind of nudge as not helpful in the last 30 days.');
  note('P16', 'Your feedback', 'pass', rejected.size ? `Leaving out: ${[...rejected].join(', ')}.` : 'Nothing marked not helpful.');

  for (const { kind, subject } of allowed) {
    for (const template of TEMPLATES[kind]) {
      const nudge = render(kind, template, subject, s.hideOnLockScreen);
      // Turning nudges back on is a request to hear from us, so earlier messages no longer count as repeats.
      const used = nudges.some((h) => h.templateId === nudge.templateId && ms(h.at) > resumed && sendAt - ms(h.at) < LIMITS.repeatDays * DAY);
      if (used) continue;
      note('P17', 'No repeats', 'pass', `Using ${nudge.templateId}.`);
      const send = sendAt <= t;
      return {
        action: send ? 'send' : 'postpone',
        reason: send ? REASON[kind] : `${REASON[kind]} Holding until ${iso(sendAt).slice(11)} ${dayWord(daysBetween(t, sendAt))}.`,
        segment, scheduledFor: iso(Math.max(sendAt, t)), nudge, log,
      };
    }
  }
  return stop('P17', 'No repeats', 'Every suitable message was sent in the last 21 days. Nothing new to say.');
}

const REASON: Record<Category, string> = {
  requested_reminder: 'You asked for this reminder.',
  topic_follow_up: 'Following up on a recent, non-sensitive chat topic.',
  tool_follow_up: 'Following up on an exercise tried recently.',
  onboarding: 'Introducing the app to a new user.',
  routine: 'An occasional user with nothing specific to follow up.',
  welcome_back: 'A low-pressure note after time away.',
  generic: 'Personalisation is off, so a neutral reminder at the chosen time.',
};
