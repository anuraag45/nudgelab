# PRD: context-aware nudges

Status: prototype spec. Thresholds marked (assumption) need data or clinical input before launch.

## Problem

A reminder can bring someone back to a support tool when it would help. The same reminder can interrupt, expose that they use a mental health app, or read as pressure. A notification raising app opens does not show that it helped: in [Bell et al. 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10337295/) a notification raised next-hour opens 3.5-fold, while time to disengagement did not differ between notification policies.

## Goal

Send a nudge only when there is a specific, consented reason for it, at a time that suits the person, and otherwise send nothing.

## Non-goals

- Crisis detection or crisis outreach. A risk flag stops nudges; what happens next belongs to the clinical safety pathway.
- Generating copy at runtime with an LLM.
- Email, SMS or WhatsApp.
- Maximising daily active users.

## Decision policy

Rules are applied in this order. The first rule that blocks settles the decision.

| ID | Rule |
|---|---|
| P1 | No push permission: send nothing. |
| P2 | Paused by the user: send nothing until the pause ends. |
| P3 | Safety hold: a conversation flagged for risk stops all automated nudges, including requested reminders, for at least 14 days and until the person has used the app again on a later day (assumption, clinical review needed). |
| P4 | A reminder the user asked for is sent at the time they chose, even in quiet hours and even if frequency limits are reached. P1 to P3 still apply. On a day with a requested reminder, no other nudge is sent. |
| P5 | Dormant (no activity for more than 30 days): send nothing, and send no goodbye message. |
| P6 | Personalisation off: only the neutral reminder, only at a time the user chose. No chosen time: send nothing. Consent, safety, frequency, backoff, feedback, dormant and no-repeat rules still apply. The recent use, lapsed, first day and daily user rules do not. |
| P7 | Time: the user's chosen hour; else the median hour of activity in the last 28 days (needs 3 or more records); else 18:00. If that falls in quiet hours, use the nearest hour outside them. Delivery window is 2 hours from that time. |
| P8 | The app was used in the last 4 hours: wait, then send later in the same window or the next day. |
| P9 | At least 3 days between nudges. Requested reminders do not count (assumption). |
| P10 | Weekly ceiling is the lower of the user's choice and the segment ceiling: new 2, daily 2, occasional 2, lapsed 1, dormant 0 (assumption). Requested reminders do not count. |
| P11 | Three nudges in a row not opened: stop push until the user turns nudges back on. Two in a row: wait 7 days after the last one (assumption). Dismissed, ignored and "not helpful" all count as not opened. |
| P12 | Lapsed (14 to 30 days without activity): only a welcome-back note, at most 2 since the last activity, at least 14 days apart. |
| P13 | New user (joined less than 7 days ago): nothing on the day of joining. Afterwards a specific follow-up if there is one, else an introduction. |
| P14 | A chat topic is referred to only if chat topic use is on, the topic is sleep, work or study, and no sensitive topic came up in the last 7 days. Never on the lock screen. Chat topic use is opt-in. Sleep and wind-down follow-ups go out only in the 4 hours before quiet hours. |
| P15 | Daily user (active on 5 or more of the previous 7 days): only a follow-up tied to something specific. No routine reminder. |
| P16 | "Not helpful" on a nudge blocks that kind of nudge for 30 days. |
| P17 | A message sent in the last 21 days is not sent again. A follow-up is only about a chat or exercise that happened after the last follow-up. Turning nudges back on clears the 21-day memory. If nothing is left, send nothing. |

Content priority when several are allowed: chat topic follow-up, then tool follow-up, then introduction (new) or routine reminder (occasional). Tool and topic follow-ups use the last 7 days.

Sensitive topics: relationships, family, grief, health, money, loneliness, body image, substance use, self-harm.

## Segments

| Segment | Definition | What they can receive |
|---|---|---|
| New | Joined under 7 days ago | Follow-up or introduction |
| Daily | Active on 5+ of the previous 7 days | Specific follow-ups only |
| Occasional | Everyone else active in the last 14 days | Follow-ups, routine reminder |
| Lapsed | 14 to 30 days quiet | Welcome-back |
| Dormant | Over 30 days quiet | Nothing |

Repeated dismissal and personalisation off are states that apply on top of any segment.

## Journeys

| Journey | Flow |
|---|---|
| New | Ask for push permission after the first useful exercise, not at install, with nothing ticked in advance. Day 1 to 6: up to 2 nudges. Offer a preferred time. |
| Daily | Normally silent. A follow-up if they tried a tool or raised a nameable topic. |
| Occasional | Up to 2 a week at their usual hour. |
| Lapsed | One welcome-back, another 14 days later at most, then silence. |
| Repeatedly dismisses | Wait 7 days after two. Stop after three and ask in the app, not by push. |
| Personalisation off | Neutral reminder at a chosen time, or nothing. |

Android 13 and later needs a [runtime permission](https://developer.android.com/develop/ui/views/notifications/notification-permission) for notifications, so the permission prompt is a designed moment, not a default.

## MVP scope

Prioritised by MoSCoW; reasoning in `DECISIONS.md`.

| Must | Should | Could | Will not (now) |
|---|---|---|---|
| Consent toggles, quiet hours, frequency caps | Preferred time picker | Contextual bandit for timing and copy | LLM-written live copy |
| Safety hold | Dismissal backoff UI card | Sensor or calendar signals | Emotion prediction from text |
| Neutral lock screen text | "Why am I seeing this?" on each message | Localised copy | Streaks and badges |
| Decision log | Discreet mode | | Win-back email campaigns |

## Success

See `EXPERIMENT_PLAN.md`. In short: more helpful sessions per user than a no-nudge holdout, with opt-outs and dismissals no worse than agreed limits.
