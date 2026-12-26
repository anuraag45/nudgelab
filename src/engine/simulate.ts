import type { Approach, Delivered, Nudge, Profile, Reaction } from './types.ts';
import { HOUR, iso, ms } from './time.ts';

export interface Sent { at: string; nudge: Nudge }

/** Runs an approach forward, asking every hour and at every postponed time. */
export function simulate(approach: Approach, profile: Profile, start: string, hours: number, reaction: Reaction, firstOnly = false): Sent[] {
  const history: Delivered[] = [...profile.history];
  const activity = [...profile.activity];
  const person: Profile = { ...profile, history, activity };
  const sent: Sent[] = [];
  let t = ms(start);
  const end = t + hours * HOUR;

  while (t < end) {
    const at = iso(t);
    const d = approach(person, at);
    if (d.action === 'send' && d.nudge) {
      sent.push({ at, nudge: d.nudge });
      if (firstOnly) break;
      history.push({ at, templateId: d.nudge.templateId, category: d.nudge.category, reaction });
      if (reaction === 'opened') activity.push({ at, kind: 'open' });
    }
    const nextHour = (Math.floor(t / HOUR) + 1) * HOUR;
    const due = d.scheduledFor ? ms(d.scheduledFor) : nextHour;
    t = due > t && due < nextHour ? due : nextHour;
  }
  return sent;
}
