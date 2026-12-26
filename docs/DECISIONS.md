# Decisions

| # | Decision | Alternatives | Why, and what it costs |
|---|---|---|---|
| 1 | Ordered rules, not a model | Contextual bandit; LLM decides | Explainable, testable and needs no data. Cannot learn individual preference. A bandit can later choose copy and time inside these rules. |
| 2 | Lock screen is neutral; detail after unlock | Personalised preview | Protects people on shared or visible phones. Probably lowers opens. |
| 3 | Fixed, reviewable copy; no runtime LLM | LLM writes each nudge | Every line can be approved by a clinician. The bank is small, which limits how often anyone can be messaged. |
| 4 | Name only sleep, work and study | Name any topic; name none | Named follow-ups are the personalisation most likely to help and most likely to unsettle. This keeps the low-risk ones. |
| 5 | Any sensitive topic in 7 days blocks all topic mentions | Skip only the sensitive one | A work follow-up the day after a family argument can miss the point badly. Costs some relevant nudges. |
| 6 | A risk flag stops all automated nudges, reminders included, for at least 14 days and until the person returns (provisional) | Send a neutral check-in; hand to outreach | An automated message is the wrong tool here. Overriding a requested reminder is debatable and needs clinical review. |
| 7 | At least 3 days between nudges | 20 hours and one per calendar day (first version) | The 14-day simulator showed ignored users getting nudges on two consecutive days. Spacing fixes that. Slower to reach new users. |
| 8 | Daily users get only specific follow-ups | Daily habit reminder | The habit already exists. |
| 9 | Stop after three unopened and ask inside the app | Keep trying new copy | Treats silence as an answer. Loses some people who would have returned. |
| 10 | Dormant users get nothing, no goodbye message | Win-back campaign | "We are stopping these reminders" can read as disappointment. |
| 11 | Recent use delays rather than cancels | Drop the nudge | The reason for it usually still holds. |
| 12 | Stateless server over synthetic profiles | Database and accounts | Nothing to breach and nothing to run. Cannot persist a session. |
| 13 | No paid API, no LLM at all | Optional LLM with fallback | Decision 3 removes the need. One less dependency and no data leaving the server. |
| 14 | Rubric and labels committed before the engine | Write tests afterwards | Git history shows labels were not fitted to the code. The same author wrote both, so this limits the bias rather than removing it. |
| 15 | Sleep and wind-down follow-ups only in the 4 hours before quiet hours | Send at the usual hour | A sleep message at 09:00 is noise. Morning-only users never get one. |
| 16 | Turning nudges back on clears repeat memory | Write more messages; show "next note on Tuesday" | An explicit request should not meet silence. They may see a line again. |
| 17 | Chat topic use is opt-in | On by default with an off switch | Consent needs an affirmative action. Fewer people will have follow-ups. |
| 18 | The bar to beat is a capped neutral reminder | A daily or engagement-driven one | Those are easy to beat and prove nothing. |
| 19 | Delete the rule-removal tooling | Keep it | It put 12 test switches inside the live decision. Lost: an automatic check of which rules are covered. |

## Scope

MoSCoW table is in `PRD.md`. The reasoning:

- **Must** items are the ones whose absence can harm someone: consent, quiet hours, caps, safety hold, neutral lock screen, and a log to audit them.
- **Should** items improve fit but the product is safe without them.
- **Could** items need real data (bandit) or new consent (sensors).
- **Will not** items either predict emotion from text or manufacture pressure.

## Open questions for the team

1. Should a safety hold also hold reminders the person set? Analysis in `SAFETY_AND_PRIVACY.md`.
2. Should daily users get any push, or only an in-app card? Recommendation: in-app, because the push arrives about when they would open anyway.
3. Should occasional users get routine notes that have nothing specific to say?
4. Is very low mood (no risk flag) a reason to hold a follow-up? Today it is not.

The weaknesses found before submission, and what was done, are in `AUDIT.md`.
