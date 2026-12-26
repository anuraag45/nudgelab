# Decisions

| # | Decision | Alternatives | Why, and what it costs |
|---|---|---|---|
| 1 | Ordered rules, not a model | Contextual bandit; LLM decides | Explainable, testable and needs no data. Cannot learn individual preference. A bandit can later choose copy and time inside these rules. |
| 2 | Lock screen is neutral; detail after unlock | Personalised preview | Protects people on shared or visible phones. Probably lowers opens. |
| 3 | Fixed, reviewable copy; no runtime LLM | LLM writes each nudge | Every line can be approved by a clinician. The bank is small, which limits how often anyone can be messaged. |
| 4 | Name only sleep, work and study | Name any topic; name none | Named follow-ups are the personalisation most likely to help and most likely to unsettle. This keeps the low-risk ones. |
| 5 | Any sensitive topic in 7 days blocks all topic mentions | Skip only the sensitive one | A work follow-up the day after a family argument can miss the point badly. Costs some relevant nudges. |
| 6 | A risk flag stops all automated nudges, reminders included, for at least 14 days and until the person returns | Send a neutral check-in; hand to outreach | An automated message is the wrong tool here. Overriding a requested reminder is debatable and needs clinical review. |
| 7 | At least 3 days between nudges | 20 hours and one per calendar day (first version) | The 14-day simulator showed ignored users getting nudges on two consecutive days. Spacing fixes that. Slower to reach new users. |
| 8 | Daily users get only specific follow-ups | Daily habit reminder | The habit already exists. |
| 9 | Stop after three unopened and ask inside the app | Keep trying new copy | Treats silence as an answer. Loses some people who would have returned. |
| 10 | Dormant users get nothing, no goodbye message | Win-back campaign | "We are stopping these reminders" can read as disappointment. |
| 11 | Recent use delays rather than cancels | Drop the nudge | The reason for it usually still holds. |
| 12 | Stateless server over synthetic profiles | Database and accounts | Nothing to breach and nothing to run. Cannot persist a session. |
| 13 | No paid API, no LLM at all | Optional LLM with fallback | Decision 3 removes the need. One less dependency and no data leaving the server. |
| 14 | Rubric and labels committed before the engine | Write tests afterwards | Git history shows labels were not fitted to the code. The same author wrote both, so this limits the bias rather than removing it. |

## Scope

MoSCoW table is in `PRD.md`. The reasoning:

- **Must** items are the ones whose absence can harm someone: consent, quiet hours, caps, safety hold, neutral lock screen, and a log to audit them.
- **Should** items improve fit but the product is safe without them.
- **Could** items need real data (bandit) or new consent (sensors).
- **Will not** items either predict emotion from text or manufacture pressure.

## Review pass, read as a hiring manager

| Weakness | Outcome |
|---|---|
| The brief asks what a nudge says and when it arrives; the case study showed neither | Added, with examples |
| One chat could be followed up twice | Fixed |
| Safety hold could lapse into a welcome-back for someone who never returned | Fixed, still needs clinical review |
| Decision log numbers jumped around | Fixed |
| A weekly-limit setting above 2 did nothing | Fixed |
| Evaluation is circular | Left; needs other people's labels |
| No user has seen it | Left; interview guide is ready |
| Message bank too small for real use | Left; needs reviewed copy |
| No hosted demo yet | Left; needs the owner's hosting account |

## Open questions for the team

1. Should a safety hold also pause reminders the person set themselves?
2. Is very low mood (no risk flag) a reason to hold a follow-up? Today it is not.
3. Should turning nudges back on reset the no-repeat memory? Scenario f10 fails because it does not.
