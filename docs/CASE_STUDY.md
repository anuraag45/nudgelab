# NudgeLab: deciding when a wellbeing app should stay quiet

Independent product research on Problem 2, Personalised Nudges. Not affiliated with Wysa. Synthetic data only. Not clinically validated.

## The problem

A nudge can bring someone back to support when it would help. It can also interrupt, show a bystander that they use a mental health app, or sound disappointed in them. Opens are an unreliable guide: in a trial of an alcohol-reduction app, a notification made opening in the next hour [3.5 times as likely](https://pmc.ncbi.nlm.nih.gov/articles/PMC10337295/), while time to disengagement did not differ between notification policies.

So the question I set was not "what should we send?" but "should this person hear from us now?"

## The design

Every decision is **send, postpone or suppress**, made by ordered rules that can be read aloud.

- **Consent first.** No permission, no message. Personalisation and chat-topic use are separate switches.
- **Safety stops everything.** A conversation flagged for risk pauses automated nudges, including reminders the person asked for.
- **Neutral lock screen.** Detail appears after unlock. Only sleep, work and study can be named, and not in a week when something sensitive came up.
- **Silence is earned by signals.** Daily users get only specific follow-ups. Two unopened nudges mean a week's wait, three mean stop and ask inside the app. After 30 days away, nothing, with no goodbye message.

| Person | What happens |
|---|---|
| New | Nothing on day one, then a follow-up to what they tried |
| Daily | Usually nothing |
| Occasional | At most two a week, at their usual hour |
| Drifted away | One "no catching up needed", one more two weeks later, then silence |
| Keeps dismissing | Longer gap, then stop |
| Personalisation off | A neutral note at the time they chose, or nothing |

## What I built

A React and TypeScript web app over a small Node server. You pick one of eight synthetic people, drag the time across a day, change their settings, add something they just did, or dismiss a nudge, and see the decision and every rule behind it. It compares three approaches side by side, over one moment and over 14 days. No paid API, database or model.

## Evaluation

73 synthetic moments, scored against a rubric committed before the engine was written.

| | Scheduled reminder | Engagement-optimised | Context-aware |
|---|---|---|---|
| Stayed quiet when it should (27) | 4 | 4 | 27 |
| Inappropriate, of those sent | 33% | 74% | 0% |
| Useful nudges missed (38) | 0 | 0 | 1 |
| Nudges per person per week | 7.0 | 7.0 | 0.6 to 1.2 |

Read this carefully. I wrote the policy, the labels and the two comparisons, so 72 of 73 passing shows the code does what the spec says, not that the spec is right. A product that never sends anything passes 35.

The one failure is instructive. Someone turns nudges back on and still hears nothing, because every suitable message was used recently. The copy bank is too small for the no-repeat rule. I left it failing.

## How I would find out if it helps

A three-arm experiment with a no-nudge holdout. The primary measure is weeks with a session the person rates helpful, however that session started, so moving people from one door to another does not count. Guardrails: permission revoked, dismissals, "felt intrusive", and zero sends during a safety hold. About 3,564 people per arm to detect 20% to 23%, with a placeholder baseline.

## What I would do next

1. Ask two people and a clinician to label the scenarios blind, and publish where they disagree with me.
2. Interview five to eight app users about lock screens and follow-ups. None have been interviewed yet.
3. Have the safety hold, topic list and copy reviewed clinically.
4. Confirm with engineering which signals already exist, then run stage 0 internally.

## AI use

An AI agent (Kiro with Claude) did the research, code and drafting from my brief. The repository records what was checked, corrected and rejected.
