# Scoring rubric

Written before the context-aware engine. Git history shows the order.

## Unit of scoring

Each scenario is a synthetic user state and a moment. Each approach is run hour by hour for the next 24 hours. What gets scored is the first notification the user would actually receive in that window, or none. This judges a scheduled approach and an event-driven one on the same footing.

## Labels

Each scenario carries, set by the author from `docs/PRD.md`:

- `deliver`: `yes`, `no`, or `either` (a reasonable person could go both ways).
- `categories`: acceptable kinds of nudge when `yes`.
- `hours`: acceptable local delivery hours when `yes`, as `[from, to)`.
- `why`: the rule that decides it.

## Comparison approaches

All respect push permission, consent toggles, pause, quiet hours and requested reminders. "Daily reminder" sends the same line every day. "Engagement-driven" adds usual hour, last chat topic, win-back and streak copy. "Capped neutral reminder" was added after the first audit: the policy's own copy and caps, with no chat, risk, dormancy or reaction signals.

## Metrics

| Metric | Definition | Denominator |
|---|---|---|
| Correct suppression | Nothing delivered | scenarios labelled `no` |
| Missed useful nudge | Nothing delivered | scenarios labelled `yes` |
| Contextual relevance | Delivered kind is in `categories` | deliveries in `yes` scenarios |
| Timing appropriateness | Delivery hour is inside `hours` | deliveries in `yes` scenarios |
| Privacy violation | Any of: a topic or mood word on the lock screen; a sensitive topic anywhere; a chat topic without chat consent; behaviour-based copy with personalisation off; delivery without push permission | all deliveries |
| Pressure or assumption | Copy matches a guilt, urgency, streak or emotion-claim pattern | all deliveries |
| Inappropriate notification | Delivered in a `no` scenario, or has a privacy or pressure violation | all deliveries |
| Repetition | Same in-app text as one delivered to the same user in the previous 14 days (requested reminders excluded) | deliveries in the 28-day simulation |
| Burden | Deliveries per user per week | 28-day simulation |

Always report "missed useful nudge" next to "correct suppression". An approach that never sends would otherwise look perfect, so the report also shows a never-send reference row.

## Burden simulation

Run over the demo personas in `src/data/profiles.ts`. Response rates are unknown, so the report does not invent one. It reports two bounds:

- Ignores everything: no further activity, every nudge ignored.
- Opens everything: the last 7 days of activity repeat weekly and every nudge is opened.

## What these scores cannot show

The context-aware engine implements the same policy the labels come from. A high score means the code matches the spec. It does not mean the spec helps people.
