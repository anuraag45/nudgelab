# NudgeLab: deciding when a wellbeing app should stay quiet

Anuraag Sharma. Independent product research on Problem 2, Personalised Nudges. Not affiliated with Wysa. Synthetic data only. Not clinically validated.

**Summary.** A nudge can bring someone back to support, or interrupt them, expose them or sound disappointed in them. NudgeLab decides for each person whether to **send, postpone or suppress**, and shows why. Recommendation: ship the rules for staying quiet first; add follow-ups from chats only if an experiment shows they beat that.

## What to ship, in order

1. The stop rules: neutral lock screen, quiet hours, at most 2 a week and 3 days apart, backoff when ignored, silence for people long gone, and a hold after a risk flag (clinicians set its length). No chat content needed.
2. Follow-ups on an exercise the person tried.
3. Opt-in follow-ups on chat topics.

**Kill rule:** if step 2 or 3 does not beat step 1 on helpful weeks, drop it.

## What the person experiences

Permission is asked after their first exercise, never at install, with nothing ticked. The lock screen never names a topic or mood.

| Situation | Lock screen | After unlock |
|---|---|---|
| Talked about work (opted in) | A suggestion is here, if you want it. | You mentioned work recently. If it is still on your mind, a short exercise might help. |
| Tried breathing | An exercise is here, if you want it. | The breathing exercise is still here. A few minutes is enough. |
| Talked about family | A few quiet minutes, if you want them. | A few quiet minutes, if you want them. |
| Away for two weeks | No catching up needed. | No catching up needed. The exercises are here whenever they are useful. |

Each message has "Why am I seeing this?", "Stop using my chats" and "Stop suggestions" (their own reminders still arrive).

**Signals used:** app opens and exercises, chat topic tags (opt-in), the risk flag (only to stop), reactions, settings. **Left alone:** message text, mood scores, location, sensors, demographics, employer data.

**When:** their chosen hour, else their usual hour, else 18:00. Sleep topics only before quiet hours. No message repeats within 21 days, and one chat gets one follow-up.

| Person | What happens |
|---|---|
| New | Nothing on day one, then a follow-up to what they tried |
| Daily | Only something specific; no habit reminder |
| Quiet 14 to 30 days | One "no catching up needed", at most one more two weeks later |
| Quiet over 30 days | Nothing, and no goodbye message |
| Ignores two, then three | Wait a week, then stop and ask inside the app |

## Decisions and what would change them

| Decision | Instead of | Why | Would change if |
|---|---|---|---|
| Ordered rules, fixed copy | Bandit or LLM messages | Every line can be reviewed; no data to learn from yet | Helpfulness data exists: let a bandit choose among approved lines |
| Name only sleep, work, study | Any topic, or none | Follow-ups can feel watched | Interviews say even these unsettle |
| Silence after 30 days | Win-back campaign | Guilt-style messages raised intent to leave in a [companion-app study](https://arxiv.org/abs/2508.19258) (preprint, about goodbyes) | A neutral note brings people back without complaints |
| Risk flag stops everything | A supportive check-in | An automated message is the wrong tool | Clinicians advise otherwise |

**Open:** the hold also cancels reminders the person set. Keeping them respects what they asked for and avoids a silent failure; holding them avoids a routine ping at a bad moment. A clinician should decide.

## Evidence

In an [alcohol-app trial](https://pmc.ncbi.nlm.nih.gov/articles/PMC10337295/) (350 new users) a notification made opening within the hour 3.5 times as likely, with no significant difference in disengagement (underpowered). Activity prompts [lost effect over six weeks](https://pmc.ncbi.nlm.nih.gov/articles/PMC6401341/). Opens are therefore not the goal, and early lifts may fade.

**Offline test:** 40 random situations drawn after the rules were frozen; 30 have a clear yes or no.

| | Daily reminder | Capped neutral reminder | Context-aware |
|---|---|---|---|
| Matches the label | 19 | 23 | 27 |
| Sent when it should not | 11 | 6 | 1 |
| Silent when it should send | 0 | 1 | 2 |

About half the gain over a daily reminder comes from caps and neutral copy alone. Every case where context-aware then beat the capped reminder came from a stop rule; **the test says nothing about whether follow-ups help.** The labels were written by the same AI that wrote the rules, and the lead over the capped reminder (right alone on 5 cases, wrong alone on 1) could be chance. An engagement-style version with streak and "we miss you" copy had a privacy or pressure problem in 25 of 37 messages, by design.

## Telling help from annoyance

Three arms: no unsolicited nudges, capped reminder, context-aware. Primary measure: weeks with a session the person rates helpful, however it started. Guardrails: permission revoked, "felt intrusive", zero sends during a hold. About 3,564 adults per arm detects 20% to 23% (placeholder baseline); a smaller gap needs more.

## Not known

No user or clinician has seen this. Topic tags and risk flags are assumed to exist and be accurate; [Wysa's privacy policy](https://legal.wysa.io/) says it detects themes and risk signs, not how well. Thresholds are guesses. The message bank is too small for real use. English only, no time zones.

## How AI was used

An AI agent (Kiro, running Claude) did the research, design, code, test cases and drafting from a written brief. Review changed the work: ignored users got nudges two days running, one chat was followed up twice, the safety hold expired for someone who never returned, sleep messages could arrive at 9am, and a trial result was overstated. Rejected: LLM-written live messages and a timing bandit.

**My own checks:** to be completed before submission.
