# NudgeLab project status

**Final assessment: GO on the project materials.** The build, automated tests, both offline evaluations and Chrome regressions passed. The two-page case study, application summary, walkthrough script, citation record and five-case applicant review are ready. The application still needs a shareable project or working-material link, walkthrough link, CV link and the applicant's personal form details.

Recovery baseline: `main` at `10718a5`, with a clean working tree at the start. This status reflects repository evidence and checks run during recovery. The original internship brief and deleted Kiro conversation were unavailable. The scope below comes from the repository's account of the brief.

## Recovered project

NudgeLab is an independent prototype for Problem 2, Personalised Nudges, in Wysa's Product & Insights Internship brief. It decides whether a synthetic wellbeing-app user should receive a notification now, later, or at all, and displays the ordered rule checks. The case study recommends shipping the rules that control when the app stays quiet first, then testing exercise and opt-in chat follow-ups against a capped neutral reminder. The proposed outcome is weeks with at least one user-rated helpful session, with permission, annoyance, privacy and safety guardrails.

| Area | Completed and located |
| --- | --- |
| Policy | `src/engine/` implements 17 ordered rules with consent, pause, neutral lock-screen copy, a risk hold, quiet hours, timing, spacing, weekly limits, backoff and repeat controls. It uses pre-tagged synthetic conversation topics and risk flags. The current hold lasts at least 14 days and until a later-day return, including for user-requested reminders. |
| Demo | `src/web/` provides Simulator, Evaluation and How it decides. Eight synthetic profiles, four simulator approaches, a 14-day timeline, simulated reactions, and recipient-facing explanations and controls are present. The unticked consent form is a preview. |
| Service | `server/` serves the built React app and decision, simulation and evaluation endpoints using Node HTTP. It validates structured inputs, limits request size, rate limits clients and serves static files from a fixed map. |
| Evidence | `eval/` contains the rubric, 73 development scenarios, a seeded 40-case holdout and blinded review sheets with a scorer. The scoring suite includes a never-send reference in addition to the four simulator approaches. |
| Documentation | `.kiro/specs/nudgelab/` holds requirements, design and tasks. `docs/` contains the PRD, desk research, decisions, experiment plan, safety and privacy notes, audit, two-page case study, and draft submission and demo materials. Docker and Render configuration are present. |

## Git evidence and audit status

| Commit | What the repository establishes |
| --- | --- |
| `fd5b24e` | Original development rubric and 73 labelled scenarios precede `decide.ts`. Later commits amended rule references and scenario metadata. |
| `9c885cb`, `32c4c5f`, `e732244` | Engine, API, UI, tests and evaluation landed, followed by risk-hold and follow-up changes and an initial review pass. |
| `47ccca8` | The first 21 pre-submission findings were recorded in `docs/AUDIT.md` before the fix commits. |
| `1ffcb23` (`rules-frozen`) | Froze the policy after changes including opt-in topic use, sleep timing, resume behavior and the capped comparator. Removed the rule-ablation tooling. |
| `36bb111` | Committed the seeded holdout states and AI-author labels before the recorded scoring implementation and results. Git establishes the commit order. Execution before a commit cannot be determined from the history. |
| `0d31ae1`, `10718a5` | Added recipient-facing UI, holdout results, blinded review tooling and remaining audit documentation, then updated the Kiro design. `src/engine/` and `src/data/` match the freeze tag. |

**Audit performed. Submission sign-off pending.** Kiro task 10 is checked, and `docs/AUDIT.md` records 24 findings and their dispositions. Its critical applicant-verification finding remains open. The audit reduced evaluation circularity with a frozen policy, seeded holdout and review sheets. The same AI wrote the policy, comparators, scorer and both sets of labels. Both sheets were empty at recovery. The case study and `docs/AI_USAGE.md` still await the applicant's verification details. The audit records citation corrections made by the prior agent. The recovery inspected that record. An independent comparison against the original internship brief remains pending.

## Checks run during recovery

Commands ran in a temporary clean clone on Windows with Node `24.16.0` and npm `11.18.0`. Generated files stayed in the clone.

| Check | Observed result |
| --- | --- |
| `npm ci` and `npm run build` | Passed. The lockfile installed, TypeScript checked and Vite produced the production bundle. |
| `npm test` | 20 passed, 0 failed, 0 skipped. Includes the four-week simulation of 1,500 seeded random profiles, rule regressions, API input handling, rate limiting and review tooling checks. |
| `npm run test:e2e` | Passed in Chrome. Covered recipient flows, keyboard time control, reduced-motion mode, and all three views in both themes at desktop and 320 px. The suite reported zero axe violations and zero horizontal overflow for those checks. |
| `npm run eval` | Passed twice. `eval/results.json` and `docs/EVALUATION_REPORT.md` matched the checkout byte for byte and matched each other across reruns. |
| `npm run holdout` and `node eval/holdout/sample.ts` | Passed. The result report and regenerated 40 states matched their committed versions. |
| `npm run review` | At recovery, both sheets were empty. Re-run during submission prep, sheet 1 had **5** decisions and sheet 2 had **0** ratings. |
| `npm run pdf` | The committed case-study PDF and the render from current Markdown each have two pages. |
| Runtime smoke check | The packaged runtime files served `/`, `/api/health`, `/api/profiles` and `/api/eval` with HTTP 200 from a separate local folder without `node_modules`. |
| Docker and hosting | Docker CLI was installed, but its Linux engine was unavailable. The image build and run remain unverified. The original repository has no configured Git remote or recorded live URL. A hosted demo and a physical-phone check remain unverified. |

### Reproduced evaluation totals

| Approach | Development scenarios passed | Holdout agreement | Holdout wrong sends | Holdout wrong silences | Holdout sends | Holdout sends flagged for privacy or pressure |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Daily reminder | 27/73 | 19/30 | 11 | 0 | 37 | 0 |
| Engagement-driven | 16/73 | 19/30 | 11 | 0 | 37 | 25 |
| Capped neutral reminder | 35/73 | 23/30 | 6 | 1 | 30 | 0 |
| Context-aware | 73/73 | 27/30 | 1 | 2 | 21 | 0 |
| Never send | 35/73 | 14/30 | 0 | 16 | 0 | 0 |

The holdout compares the presence of a send in the next 24 simulated hours. Ten `either` labels are excluded from agreement. Copy flags come from automated checks on delivered text. Context-aware was right alone five times against capped neutral, which was right alone once. All five wins came from weekly limits, backoff, dormancy or the safety hold. The context-aware policy did send exercise follow-ups in the holdout, but the scoring cannot establish whether a follow-up helped or was better than a generic reminder. The development score shows agreement with the project's hand-authored rubric. There is no measured effect on users, helpfulness or annoyance. Individual holdout outcomes are omitted here to preserve the review procedure.

## Remaining tasks and decisions

### Applicant review result

The applicant supplied five send-or-stay-quiet decisions before seeing case-level comparisons and chose to stop there. The frozen context-aware policy matched three of those five. Daily, engagement-driven and capped neutral also matched three each. Never-send matched two. The AI author matched two of the four cases with firm AI labels. Sheet 2 remained unrated.

For Case 4, the applicant chose send, and the policy suppressed under its three-day spacing rule because the synthetic history showed nudges the previous evening. For Case 5, the applicant chose send, and the policy suppressed because the lapsed-user cap of one per rolling week was already reached. The applicant supplied no reasons for those two decisions. This partial, single-reviewer result cannot distinguish the approaches or resolve either threshold. Evaluation labels and the frozen policy were preserved.

### Before submitting

1. Make the case study and relevant working materials available to reviewers. GitHub and Render are prepared for publishing and optional hosting.
2. Record and share the two-minute walkthrough. Supply the CV link and personal information through Wysa's form, then submit.

### Unresolved product decisions and limits

- **Risk and reminders.** Decide with a clinician whether a risk hold should block reminders the person explicitly set, how the hold should end, and how to communicate it. The prototype follows the conservative hold policy recorded in `docs/SAFETY_AND_PRIVACY.md`.
- **Audience and timing.** Decide whether daily users should get in-app cards only, whether occasional users should receive generic routine notes, and whether very low mood without a risk flag should suppress a follow-up. The current thresholds and segment boundaries are assumptions. The experiment also needs a fallback if too few sessions receive helpfulness ratings.
- **Experiment and research.** User interviews, independent copy review, assistive-technology testing, and a live experiment remain pending. The offline capped comparator lacks the safety hold, and the never-send reference sends nothing. The proposed live experiment specifies common consent, requested-reminder and safety rules across arms, so the offline comparisons cannot be treated as that experiment.
- **Technical scope.** The demo has 15 English templates, one-off reminders, naive local times, browser-tab simulation state, and pre-supplied topic tags and risk flags. Production would need delivery and platform behavior, recurring reminders, time zone and daylight-saving handling, classifier validation and clinical, privacy, legal and security review. These are separate from preparing the synthetic demo submission.

The final package addresses Wysa's Problem 2 prompts with an executable notification experience, signal and timing choices, quiet and daily user journeys, an experiment for helpfulness and annoyance, explicit assumptions, and an applicant/AI contribution record. The applicant checked Bell et al. Codex checked all four case-study references from original sources. Docker was unavailable locally. The form accepts different formats and specifically requires a shareable working-material link and a walkthrough link.
