# Evaluation report

Offline only. No person received a notification.

**If you are going to fill the sheets in `eval/review/`, do that first. This report will sway you.**

## What each piece of evidence is worth

| Evidence | Independent of the rules? | Worth |
|---|---|---|
| Applicant review (`eval/review/`) | Five decisions recorded before policy outputs were shared | Context-aware and capped neutral each matched 3/5. No message ratings. |
| Random holdout, 40 situations | States yes, labels no | Weak |
| 1,500 random users against fixed guarantees | Needs no labels | Shows the safety and consent rules hold in code |
| 73 development scenarios | No | Shows the code matches the spec |

## Random holdout

40 states from a seeded sampler (`eval/holdout/sample.ts`), drawn after the rules were tagged `rules-frozen`. Labels were committed before any approach ran on them. Only "send or not in the next 24 hours" is judged. No rule changed afterwards. Reproduce with `npm run holdout`.

| Approach | Matches the label | Sent when it should not | Silent when it should send | Privacy or pressure problems |
|---|---|---|---|---|
| Daily reminder | 19/30 | 11 | 0 | 0 of 37 |
| Engagement-driven | 19/30 | 11 | 0 | 25 of 37 |
| Capped neutral reminder | 23/30 | 6 | 1 | 0 of 30 |
| Context-aware | 27/30 | 1 | 2 | 0 of 21 |
| Never send | 14/30 | 0 | 16 | none sent |

- Against the capped reminder, context-aware is right alone on 5 cases and wrong alone on 1. An exact sign test gives p = 0.22: **this could be chance.** Against the daily reminder it is 10 and 2 (p = 0.04).
- 95% intervals overlap: 27/30 is roughly 74% to 96%, 23/30 roughly 59% to 88%.
- All five cases it won alone came from stop rules (weekly limit, backoff, dormancy, safety hold). Follow-ups were not tested.
- Its three disagreements: one routine note sent when there was nothing new to say, and two silences from the spacing and "not helpful" rules.
- The labels are the AI author's, who knew the rules. The sampler's distributions are guesses and produce some states real data would not.

## Development set

73 hand-written scenarios, rubric in `eval/RUBRIC.md`. Reproduce with `npm run eval`.

<!-- results:start -->
| Metric | Daily reminder | Engagement-driven | Capped neutral reminder | Context-aware | Never send (reference) |
|---|---|---|---|---|---|
| Scenarios passed | 27/73 | 16/73 | 35/73 | 73/73 | 35/73 |
| Correct suppression (higher is better) | 4/27 (15%) | 4/27 (15%) | 8/27 (30%) | 27/27 (100%) | 27/27 (100%) |
| Missed useful nudge | 0/38 (0%) | 0/38 (0%) | 0/38 (0%) | 0/38 (0%) | 38/38 (100%) |
| Contextual relevance | 23/38 (61%) | 18/38 (47%) | 23/38 (61%) | 38/38 (100%) | n/a |
| Timing appropriateness | 32/38 (84%) | 38/38 (100%) | 38/38 (100%) | 38/38 (100%) | n/a |
| Privacy violations | 0/69 (0%) | 12/69 (17%) | 0/65 (0%) | 0/45 (0%) | n/a |
| Pressure or emotional assumption | 0/69 (0%) | 32/69 (46%) | 0/65 (0%) | 0/45 (0%) | n/a |
| Inappropriate notifications | 23/69 (33%) | 51/69 (74%) | 19/65 (29%) | 0/45 (0%) | n/a |
| Repetition, everything ignored | 215/224 (96%) | 34/224 (15%) | 40/65 (62%) | 0/17 (0%) | n/a |
| Repetition, everything opened | 215/224 (96%) | 207/224 (92%) | 40/65 (62%) | 0/38 (0%) | n/a |
| Nudges per user per week, ignored | 7.0 | 7.0 | 2.0 | 0.5 | 0.0 |
| Nudges per user per week, opened | 7.0 | 7.0 | 2.0 | 1.2 | 0.0 |

### Context-aware failures

| Scenario | Title | Problem |
|---|---|---|
| none | | |
<!-- results:end -->

The context-aware score is 73 of 73 because the last failure was fixed after seeing it. This set no longer tests anything.

## The scenario that failed: f10

Someone ignored three routine notes, sent 20, 13 and 10 days earlier, then turned nudges back on. The expected result was a routine note. The engine sent nothing.

- **Cause:** there are three routine messages, none may repeat within 21 days, and turning nudges back on reset backoff but not that memory.
- **Size:** here the first message became eligible one day later. In the worst case the wait was about 11 days.
- **Was the label wrong?** No. Someone who asks to hear from us should not meet silence with no explanation.
- **Fix:** turning nudges back on now clears the repeat memory. The alternative, writing more messages, needs clinical review of new copy and is still worth doing.
- **Cost:** they may see a line they ignored before.

## Bias audit

| Source of bias | Effect | Done | Remains |
|---|---|---|---|
| One author for rules, labels, comparisons and scorer | Flatters context-aware | Random holdout; blinded sheets | Holdout labels are the same author's |
| Development labels derived from the rules | Circular | Renamed as development set | |
| Comparisons send daily | Most of the suppression gap was "sends every day" | Added the capped neutral reminder | It lacks some things a real team might add, such as dormancy |
| Engagement copy written to be bad, scorer patterns written to catch it | Its privacy and pressure counts are by design | Said so wherever shown | Not a finding about any product |
| Timing judged by hour of day | A delay of one day is invisible | | Open |
| Only the first message in 24 hours is judged | Sequences are unscored | 28-day run for burden and repetition | |
| Scenario mix chosen by hand | Pass rates are not real base rates | Holdout is sampled | Sampler is guesswork |

## Changes made after seeing results

No label was edited to make something pass.

| Change | Reason | Effect |
|---|---|---|
| Spacing from 20 hours to 3 days (P9) | Ignored users got nudges on consecutive days | None on pass count |
| Follow-up needs something newer than the last one (P17) | One ignored chat was followed up twice | None on pass count |
| Safety hold lasts until the person returns (P3) | A welcome-back could reach someone who never came back | One "either" scenario now gets nothing |
| Turning nudges back on clears repeat memory (P17) | f10 | 72 to 73 |
| Sleep follow-ups only before quiet hours (P14) | Could arrive at 09:00 | None |
| Capped neutral reminder added | Fairer comparison | New column |
| Rule-removal tooling deleted | 12 test switches in the live function | Its finding stands: several rules rest on one scenario |

The holdout was drawn after all of these.

## Guarantees checked without labels

`test/engine.test.ts` runs 1,500 random users for four weeks and asserts for every delivery: permission on, not paused, no safety hold, no topic or mood on the lock screen, outside quiet hours (requested reminders excepted), 3 days apart, under the weekly cap, one follow-up per chat or exercise, no repeat within 21 days, no behaviour-based copy with personalisation off, and at most 3 unsolicited nudges to someone who ignores everything.

## Still needed

1. Further reviewer feedback on copy and clinical review of the proposed risk hold before real use.
2. Real, consented, de-identified event sequences to check the thresholds.
3. A live experiment. Nothing here predicts whether nudges help.
