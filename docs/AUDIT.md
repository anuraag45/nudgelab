# Pre-submission audit

Audited against the Problem 2 brief. Findings 1 to 21 were committed before any fix (commit "Audit findings"). **Critical** would sink the application or harm a person; **High** a reviewer would mark down.

## Against the brief

| The brief asks | Verdict |
|---|---|
| Personalised notification experience | Now present: consent ask (preview), message, why, controls. Earlier it was only a debugger |
| Based on chats and engagement | Engagement yes. Chats only as pre-tagged topics; no classifier |
| Which signals, what it says, when | Answered |
| Not intrusive or repetitive | Answered in rules; unproven with people |
| Quiet against daily users | Answered. Daily-user push timing is still weak (14) |
| Help against annoyance | Plan only; nothing measured |
| Something that runs | Yes, locally. Not hosted |
| Where AI helped, what you checked, revised, rejected | AI part recorded. **Your part is empty** |

## Findings

| # | Severity | Weakness | Outcome |
|---|---|---|---|
| 1 | Critical | Nothing checked by the applicant | **Open, yours** |
| 2 | Critical | Circular evaluation | Reduced: frozen rules, random holdout, blinded sheets. Labels still the AI's |
| 3 | Critical | Straw-man comparisons | Capped neutral reminder added. The gap shrank to 27 against 23, possibly chance |
| 4 | Critical | No experience for the recipient | Fixed: why, controls, consent preview |
| 5 | High | Sleep follow-ups at 09:00 | Fixed |
| 6 | High | Silence after "turn nudges back on" (f10) | Fixed. The gap was one day in f10, up to about 11 |
| 7 | High | Chat topics on by default | Fixed: opt-in |
| 8 | High | Risk flag cancels requested reminders | **Open, yours and a clinician's** |
| 9 | High | "Based on chats" assumed | Stated in case study and docs; not built |
| 10 | High | Three weak citations | Fixed, see `CITATIONS.md` |
| 11 | High | No users | **Open, yours** |
| 12 | High | Case study read like a spec | Rewritten: recommendation, order of shipping, kill rule |
| 13 | Medium | Weak copy | Rewritten; not clinically reviewed |
| 14 | Medium | Daily users pushed when they would open anyway | **Open, yours** |
| 15 | Medium | Phone usability | Fixed: summary bar, text list, 320px |
| 16 | Medium | Accessibility faults | Fixed; axe scan now in the browser test. No assistive technology testing |
| 17 | Medium | Rule-removal machinery | Deleted |
| 18 | Medium | Pause silently covered reminders | Button now says "Pause everything" |
| 19 | Low | Message bank too small, unreviewed | **Open** |
| 20 | Low | No time zones | **Open**, stated |
| 21 | Low | Not deployed, container not built | **Open, yours** |

## Found during the work

| # | Severity | Weakness | Outcome |
|---|---|---|---|
| 22 | High | The case study implied follow-ups drove the result; the test never touched them | Said plainly |
| 23 | Medium | A routine note has nothing new to say, so it is a capped generic reminder. The holdout disagreed once for this reason | **Open**: test whether occasional users should get it at all |
| 24 | Medium | Seeded reminders are one-off; real ones repeat | **Open**, stated |

## As a product manager

- The strongest idea is restraint, and it is cheap to ship. The weakest is chat follow-up: most sensitive, least evidenced, dependent on a classifier nobody has measured. Ship order now reflects that.
- 17 ordered rules are a lot to explain to a clinician and to keep consistent. Before building for real, try to cut to the ones an experiment can justify.
- Success depends on people rating sessions. If few do, the primary measure fails; agree a fallback first.
