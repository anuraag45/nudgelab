# Experiment plan (proposed, not run)

## Question

Do context-aware nudges help people, compared with no unsolicited nudges and with a capped neutral reminder?

## Metrics

**Primary.** Share of the four weeks in which a person has at least one helpful session. A helpful session is an exercise or chat the person completes and rates helpful with one tap. It counts however the session started, so a nudge cannot win by moving sessions from one door to another.

**Supporting.** Opens within 1 and 24 hours, exercises completed, day-30 retention, rating response rate.

**Guardrails.** Push permission revoked, notifications switched off in the app, uninstalls, dismiss rate, "not helpful" rate, privacy complaints, sends during a safety hold (must be 0), topic or mood on a lock screen (must be 0).

**Exploratory.** WHO-5 change at four and eight weeks, with consent. Not powered, and not a clinical claim.

## Telling help apart from engagement

1. Keep a holdout with no unsolicited nudges for the whole period.
2. Analyse everyone as randomised, not only people who opened something.
3. Count outcomes the person rates, wherever the session started.
4. Compare total sessions, not only nudge-led ones, to detect substitution.
5. Look at weeks 5 to 8 to see whether any effect lasts. Prompt effects can fade ([HeartSteps](https://pmc.ncbi.nlm.nih.gov/articles/PMC6401341/)).
6. Break guardrails down by segment. A good average can hide harm to one group.

If opens rise and helpful weeks do not, the result is a failure.

## Design

- Arms: holdout, capped neutral reminder, context-aware. Requested reminders, consent and safety rules apply in all three.
- Randomise by person, stratified by segment. Adults only.
- Four weeks, plus four weeks of follow-up.
- Sample size: 3,564 per arm to detect 20% to 23% on a binary weekly helpful-session rate, with 80% power and two-sided alpha 0.025 (two comparisons with the context-aware arm). The 20% baseline is a placeholder. At 20% to 22% it becomes 7,884.
- Fix the analysis plan before launch. Do not stop early on opens.
- Decision: keep context-aware only if helpful weeks beat the capped reminder by the agreed margin and no guardrail is worse. Otherwise ship the simpler one.
- Before launch, confirm which dismiss events each platform reports. Backoff needs only "opened or not"; in one [trial](https://pmc.ncbi.nlm.nih.gov/articles/PMC10337295/), swipes were not recorded.
- Later, inside the winning arm, run a micro-randomised trial on time and copy.

## Event schema

All events carry `anon_user_id`, `event_time`, `arm`, `segment`, `policy_version`. None carry message text, topic, mood or risk details.

| Event | Extra properties |
|---|---|
| `nudge_evaluated` | `action`, `rule_id` |
| `nudge_delivered` | `nudge_id`, `category`, `template_id`, `scheduled_hour`, `discreet` |
| `nudge_opened` | `nudge_id`, `minutes_since_delivery` |
| `nudge_dismissed` | `nudge_id` |
| `nudge_feedback` | `nudge_id`, `value` (helpful, not_helpful, intrusive) |
| `session_completed` | `source` (nudge, organic, reminder), `activity_type` |
| `session_rated` | `helpful` |
| `consent_changed` | `setting`, `value` |
| `push_permission_changed` | `value` |

`category` can itself hint at what someone discussed. Treat the table as sensitive.

## Feedback from people

- One tap on the in-app card: helpful, not for me, felt intrusive.
- "Why am I getting this?" showing the reason in plain words.
- Five interviews a month across segments, including people who turned nudges off.
- Read store reviews and support tickets for notification complaints.

## Rollout

| Stage | Who | Go on only if |
|---|---|---|
| 0 | Staff with synthetic accounts | No guardrail breach; clinician approves every template |
| 1 | 1% of adult direct users | 2 weeks with zero must-be-zero events |
| 2 | 10%, experiment starts | Permission revocation within 1 point of holdout |
| 3 | 50% | Primary metric not worse; guardrails hold |
| 4 | Everyone, then institutions | Privacy and contract review for institutional users |

## Roll back

- Any send during a safety hold, or any topic on a lock screen: stop all nudges at once.
- Permission revocation more than 1 point above holdout: stop the arm.
- A template marked not helpful or dismissed by more than 40% of at least 200 recipients: retire it.

These thresholds are starting proposals to agree with the team.
