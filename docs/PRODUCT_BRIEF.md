# Product brief: NudgeLab

**Problem.** A wellbeing app wants to reach people when it can help. A badly judged notification interrupts, reveals app use to whoever sees the screen, or reads as pressure. Opens are easy to raise and say little about help received ([Bell et al. 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10337295/)).

**Who.** Adults using a chat-based support app: new, daily, occasional, drifted away, tired of notifications, or unwilling to be personalised.

**Bet.** Deciding well when to say nothing will keep permission and trust, and a specific follow-up will be worth more than a daily ping. Unproven.

**What it does.** For each person and moment: send, postpone or suppress, with the rules that decided it. Lock screen text never names a topic or mood. Chat content is used only as a topic tag, only with consent, and only for sleep, work and study.

**Out of scope.** Crisis detection, runtime LLM copy, email or SMS, employer-facing views.

**Success measure.** Weeks with at least one helpful session per user, against a no-nudge holdout. Guardrails: permission revoked, dismissals, "not helpful", and zero sends during a safety hold.

**Evidence so far.** An offline check on 73 synthetic moments (`EVALUATION_REPORT.md`). It shows the policy is implemented as written. It says nothing yet about real people.

**Biggest risks.** The safety hold depends on a risk classifier this prototype does not have. Thresholds are guesses. Follow-ups may feel like surveillance even when consented.

**Needed from others.** Clinical review of copy and the safety hold, privacy and legal review of consent wording, design review of the permission moment, engineering confirmation of which signals exist.
