# NudgeLab: deciding when a wellbeing app should stay quiet

Anuraag Sharma. Independent product research on Problem 2, Personalised Nudges. Not affiliated with Wysa. Synthetic data only. Not clinically validated.

## The problem

A nudge can bring someone back to support when it would help. It can also interrupt, show a bystander that they use a mental health app, or sound disappointed in them. Opens are a poor guide. In a [trial of an alcohol-reduction app](https://pmc.ncbi.nlm.nih.gov/articles/PMC10337295/), a notification made opening in the next hour 3.5 times as likely, while time to disengagement did not differ between notification policies.

The product question is therefore "should this person hear from us now?" Every answer is **send, postpone or suppress**, from ordered rules that can be read aloud.

## Signals

**Used:** when the app was opened and which exercise was tried; topic tags from chats (with separate consent); the risk flag (only to stop messages); reactions to earlier nudges; the person's settings.

**Left alone:** message text, mood scores, location, sensors, demographics, anything from an employer.

## What a nudge says

The lock screen never names a topic or mood. Detail appears after unlock.

| Situation | Lock screen | After unlock |
|---|---|---|
| Talked about work | A short note for you, whenever suits. | You mentioned work recently. If it is still on your mind, there is a short exercise for it. |
| Tried breathing | A short note for you, whenever suits. | You tried the breathing exercise recently. It is here if you want it again. |
| Talked about family | A few quiet minutes, if you want them. | A few quiet minutes, if you want them. |
| Away for two weeks | No catching up needed. | No catching up needed. The exercises are here whenever they are useful. |

Only sleep, work and study are ever named, and none of them in a week when something sensitive came up. There is no guilt, streak or claim about how someone feels.

## When it arrives, and when it does not

- At the hour the person chose, else their usual hour of use, else 18:00. Never in quiet hours, unless they set a reminder for that time.
- At least 3 days apart and at most 2 a week. One follow-up per chat or exercise. No message repeated within 21 days.
- Two unopened: wait a week. Three: stop, and ask inside the app. "Not helpful" switches that kind off for 30 days.
- A conversation flagged for risk stops all automated messages for at least 14 days, and until the person comes back on their own.

## Daily users and people who went quiet

| Person | What happens |
|---|---|
| New | Nothing on day one, then a follow-up to what they tried |
| Daily | Nothing unless there is something specific; no habit reminder |
| Occasional | A follow-up or a short neutral note, at their usual hour |
| Quiet for 14 to 30 days | One "no catching up needed", at most one more two weeks later |
| Quiet for over 30 days | Nothing, and no goodbye message |
| Personalisation off | A neutral note at the time they chose, or nothing |

## The prototype

A React and TypeScript web app over a small Node server. Pick one of eight synthetic people, drag the time across a day, change their consent, add something they just did, or dismiss a nudge, and see the decision with every rule behind it. It compares three approaches side by side, at one moment and over 14 days. No paid API, database or language model.

## Offline evaluation

73 synthetic moments, scored against a rubric committed before the engine was written.

| | Scheduled reminder | Engagement-optimised | Context-aware |
|---|---|---|---|
| Stayed quiet when it should (27) | 4 | 4 | 27 |
| Inappropriate, of those sent | 33% | 74% | 0% |
| Useful nudges missed (38) | 0 | 0 | 1 |
| Nudges per person per week | 7.0 | 7.0 | 0.5 to 1.2 |

**This is weaker than it looks.** One author wrote the policy, the labels and both comparison approaches. 72 of 73 passing shows the code does what the spec says, not that the spec is right. A product that never sends anything passes 35.

The one failure: someone turns nudges back on and still hears nothing, because every suitable message was used recently. The message bank is too small for the no-repeat rule. It is left failing.

## Helping or annoying?

A three-arm experiment with a holdout that gets no unsolicited nudges. The primary measure is weeks with a session the person rates helpful, however it started, so moving people from one entry point to another does not count. Guardrails: permission revoked, dismissals, "felt intrusive", and zero sends during a safety hold. About 3,564 people per arm would detect a rise from 20% to 23% (the 20% baseline is a placeholder).

## Assumptions to check

- Activity events, topic tags and a risk flag can be read by a notification service. Wysa's privacy policy suggests they exist; engineering must confirm, and the flag's reliability needs clinical data.
- Spacing, caps, segment boundaries and the 14-day hold are guesses.
- Naming work, sleep or study after unlock feels helpful rather than watchful.
- Users are adults, read English, and can be reached by push.

## Next

Blind labels from two people and a clinician; five to eight user interviews about lock screens and follow-ups; clinical review of the copy and safety hold. None of these have happened yet.

## How AI was used

An AI agent (Kiro, running Claude) did the research, design, code, scenarios and drafting from my brief. Testing and review of the build changed it: the first spacing rule let ignored users get nudges two days running, one chat could be followed up twice, and the safety hold expired even for someone who never returned. Rejected: LLM-written live messages, a timing bandit, and a vendor blog's restatement of a trial.

**My own checks:** to be completed before submission.
