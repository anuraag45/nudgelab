# Evaluation report

Offline evaluation on synthetic data. No user saw any notification.

## Method

- 73 hand-written scenarios in six groups: normal, ambiguous, conflicting signals, privacy, fatigue, edge cases (`eval/scenarios.ts`).
- Rules for scoring in `eval/RUBRIC.md`, committed with the labels before the engine existed.
- Each approach runs hour by hour for 24 hours from the scenario's moment; the first notification delivered is scored.
- Repetition and burden come from a 28-day run over the eight demo people, once assuming everything is ignored and once that everything is opened.
- Reproduce with `npm run eval`. It is deterministic and rewrites the tables below.

The two comparison approaches were written by the same author as the policy. Both respect push permission, consent toggles, pause, quiet hours, requested reminders and one message a day. "Engagement-based" adds the usual hour, the last chat topic and win-back or streak copy. Read the comparison as showing what the extra rules change, not as a measurement of any product.

## Results

<!-- results:start -->
| Metric | Generic scheduled | Engagement-based | Context-aware | Never send (reference) |
|---|---|---|---|---|
| Scenarios passed | 27/73 | 16/73 | 72/73 | 35/73 |
| Correct suppression (higher is better) | 4/27 (15%) | 4/27 (15%) | 27/27 (100%) | 27/27 (100%) |
| Missed useful nudge | 0/38 (0%) | 0/38 (0%) | 1/38 (3%) | 38/38 (100%) |
| Contextual relevance | 23/38 (61%) | 18/38 (47%) | 37/37 (100%) | n/a |
| Timing appropriateness | 32/38 (84%) | 38/38 (100%) | 37/37 (100%) | n/a |
| Privacy violations | 0/69 (0%) | 12/69 (17%) | 0/44 (0%) | n/a |
| Pressure or emotional assumption | 0/69 (0%) | 32/69 (46%) | 0/44 (0%) | n/a |
| Inappropriate notifications | 23/69 (33%) | 51/69 (74%) | 0/44 (0%) | n/a |
| Repetition, everything ignored | 215/224 (96%) | 34/224 (15%) | 0/17 (0%) | n/a |
| Repetition, everything opened | 215/224 (96%) | 206/224 (92%) | 0/38 (0%) | n/a |
| Nudges per user per week, ignored | 7.0 | 7.0 | 0.5 | 0.0 |
| Nudges per user per week, opened | 7.0 | 7.0 | 1.2 | 0.0 |

### Context-aware failures

| Scenario | Title | Problem |
|---|---|---|
| f10 | Turned nudges back on after backoff | missed a useful nudge |

### What breaks when one rule is removed

| Rule | Scenarios that stop passing |
|---|---|
| P3 Safety hold | c02, p02, e12 |
| P5 Dormant silence | n11, e01, e10 |
| P8 Recent use | none: not covered by any scenario |
| P9 Three-day spacing | f04 |
| P10 Weekly limit | c09 |
| P11 Backoff | f02 |
| P12 Lapsed limits | f07 |
| P13 First-day silence | n03 |
| P14 Sensitive topic filter | a03, p11 |
| P15 No routine for daily users | n09, a06, p09 |
| P16 Not helpful feedback | c06, c07, f09 |
| P17 No repeats | f06 |
<!-- results:end -->

## Reading the results

**Where the context-aware approach differs.** It sends nothing in the 27 moments where nothing should be sent; both comparisons do so in 4. It sends about 0.5 to 1.2 nudges per person per week against 7.

**Where the comparisons do as well or better.** Neither misses a useful nudge, because they almost always send. The engagement approach times every one of its useful nudges acceptably. The generic reminder has no privacy violations because it says nothing about anyone. Removing the pressure copy from the engagement approach would fix that score and leave its 4 of 27 suppression unchanged, because that comes from sending every day.

**Why the 72 of 73 is not impressive on its own.** The engine implements the policy the labels came from, and one author wrote both. It shows the code matches the spec. The "never send" column is there because an empty product passes 35 scenarios.

## Failure analysis

**f10, turned nudges back on after backoff.** The label expects a routine note. All three routine messages were used in the last 21 days, so the no-repeat rule (P17) sends nothing. The label conflicts with the policy, and the policy has a real gap: someone who asks to hear from us again gets silence. Options are a larger reviewed copy bank or clearing the no-repeat memory on resume. Both the label and the rule are left as they were, because editing either to reach 73 would hide the gap.

**P8 (recent use) is not isolated by any scenario.** Removing it changes no verdict. The rubric scores timing by hour of day, so a nudge delayed to the same hour tomorrow looks like one sent today. A unit test covers the delay, but the scenario set gives no evidence it matters.

**Several rules rest on one scenario** (P11, P12, P13, P17). One wrong label would remove their only coverage.

**The content pool limits reach.** With three routine messages and a 21-day no-repeat rule, an occasional user gets at most one routine note a week on average, below the ceiling of two.

## Changes made after seeing results

Recorded so the scores can be read honestly. No label or expected value was changed.

| Change | Reason | Effect on scores |
|---|---|---|
| Spacing raised from 20 hours to 3 days (P9) | The demo showed nudges on consecutive days to someone ignoring them | No change to pass count; P10 is now exercised alone by fewer scenarios |
| Engagement approach now respects the chat-topic toggle | It was ignoring a setting a competent app would honour | Privacy violations 14 to 12 |
| One scenario renamed from p13 to p02 | Numbering gap | None |
| A follow-up needs something newer than the last follow-up (P17) | A replay showed one ignored chat followed up twice, 3 days apart | Pass count unchanged |
| Safety hold lasts until the person returns (P3) | After 14 days, someone who never came back could get a welcome-back note | Pass count unchanged; a11 (either) now gets nothing |
| Rules renumbered to run order, and the rule numbers in scenario notes with them | The decision log printed numbers out of order | None |

## Guarantees checked separately from the labels

`test/engine.test.ts` simulates 1,500 randomly generated users for four weeks and asserts, for every delivery: push permission on, not paused, no safety hold, no topic or mood on the lock screen, outside quiet hours (requested reminders excepted), 3 days apart, under the weekly ceiling, one follow-up per chat or exercise, nothing after a risk flag until they return, no repeated message within 21 days, no behaviour-based copy with personalisation off, and at most 3 unsolicited nudges to someone who ignores everything. These do not depend on anyone's labels.

## What would make this stronger

1. Blind labels from two or three other people, including a clinician. `eval/labelling-sheet.csv` lists every scenario with empty columns. Report agreement, then re-score. **Not done.**
2. Scenarios written by someone who has not read the policy.
3. Real, consented, de-identified event sequences to check the segment thresholds.
4. A live experiment. Nothing here predicts whether nudges help.
