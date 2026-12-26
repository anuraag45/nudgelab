# NudgeLab: deciding when a wellbeing app should stay quiet

Anuraag Sharma. Independent product research on Problem 2, Personalised Nudges. Not affiliated with Wysa. Synthetic data only. Not clinically validated.

**Summary.** A nudge can bring someone back to support, or interrupt them, expose them or sound disappointed in them. NudgeLab decides for each person whether to **send, postpone or suppress**, and shows why. Recommendation: ship the rules for staying quiet first; add follow-ups from chats only if an experiment shows they beat that.

## What to ship, in order

1. The stop rules: neutral lock screen, quiet hours, at most 2 a week and 3 days apart, backoff when ignored, silence for people long gone, and a hold after a risk flag (clinicians set its length). No chat content needed.
2. Follow-ups on an exercise the person tried.
3. Opt-in follow-ups on chat topics.

**Kill rule:** if step 2 or 3 does not beat step 1 on helpful weeks, drop it.

## What the person experiences

The prototype previews an unticked permission ask intended for after the first exercise. The lock screen never names a topic or mood.

| Situation | Lock screen | After unlock |
|---|---|---|
| Talked about work (opted in) | A suggestion is here, if you want it. | You mentioned work recently. If it is still on your mind, a short exercise might help. |
| Tried breathing | An exercise is here, if you want it. | The breathing exercise is still here. A few minutes is enough. |
| Talked about family | A few quiet minutes, if you want them. | A few quiet minutes, if you want them. |
| Away for two weeks | No catching up needed. | No catching up needed. The exercises are here whenever they are useful. |

Suggestions explain why they appeared and let the person stop suggestions or, where relevant, stop chat-topic use. Turning off suggestions preserves requested reminders, subject to push permission, pause and the risk hold.

**Signals used:** app opens and exercises, chat topic tags (opt-in), the risk flag (only to stop), reactions, settings. **Left alone:** message text, mood scores, location, sensors, demographics, employer data.

**When:** their chosen hour, else their usual hour, else 18:00. Sleep topics only before quiet hours. No message repeats within 21 days, and one chat gets one follow-up.

| Person | What happens |
|---|---|
| New | Nothing on day one, then a follow-up to what they tried |
| Daily | Only something specific; no habit reminder |
| Quiet 14 to 30 days | One "no catching up needed", at most one more two weeks later |
| Quiet over 30 days | Nothing, and no goodbye message |
| Ignores two, then three | Wait a week, then stop and ask inside the app |

<div style="break-before: page"></div>

## Decisions and what would change them

| Decision | Instead of | Why | Would change if |
|---|---|---|---|
| Ordered rules, fixed copy | Bandit or LLM messages | Every line can be reviewed; no data to learn from yet | Helpfulness data exists: let a bandit choose among approved lines |
| Name only sleep, work, study | Any topic, or none | Follow-ups can feel watched | Interviews say even these unsettle |
| Silence after 30 days | Win-back campaign | A [companion-app preprint](https://arxiv.org/abs/2508.19258v3) found manipulative farewells increased intent to leave. It studied chat exits. | A neutral note brings people back without complaints |
| Risk flag stops everything | A supportive check-in | An automated message is the wrong tool | Clinicians advise otherwise |

**Open:** the hold also cancels reminders the person set. Keeping them respects what they asked for and avoids a silent failure; holding them avoids a routine ping at a bad moment. A clinician should decide.

## Evidence

In the [Drink Less trial](https://mhealth.jmir.org/2023/1/e38342), notifications made opening within an hour 3.5 times as likely. The disengagement comparison fell short of its target sample size. In [HeartSteps](https://pmc.ncbi.nlm.nih.gov/articles/PMC6401341/), the effect of walking prompts on 30-minute step counts diminished over six weeks. This motivates measuring helpfulness over time.

**Offline test:** 40 random situations drawn after the rules were frozen; 30 have a clear yes or no.

| | Daily reminder | Capped neutral reminder | Context-aware |
|---|---|---|---|
| Matches the label | 19 | 23 | 27 |
| Sent when it should not | 11 | 6 | 1 |
| Silent when it should send | 0 | 1 | 2 |

All five cases where context-aware alone matched the label against the capped reminder came from stop rules. The capped reminder alone matched once. The same AI wrote the labels and policy. The gap could be chance, and the test cannot establish whether follow-ups help.

## Telling help from annoyance

Compare no unsolicited nudges, capped neutral reminders and context-aware nudges with shared safety rules. Measure the share of weeks with a session rated helpful, regardless of how it started. Track opt-outs and intrusive feedback. Require zero sends during the risk hold. Keep the simpler policy if follow-ups fail to improve helpful weeks.

## Not known

The simulator uses synthetic data, pre-supplied topic tags and risk flags, and assumed thresholds. [Wysa's privacy policy](https://legal.wysa.io/) describes theme and risk detection. Signal availability and accuracy for this use remain assumptions. No user outcome or clinical evidence was collected.

## How AI was used

Kiro helped research, design, build, test and draft from my written brief. Codex reproduced the checks, verified sources and edited the submission. During AI-assisted review, the design dropped live LLM copy and added spacing after consecutive-day sends were observed.

**My checks.** I verified the Drink Less citation and made five blinded send decisions before seeing the policy's outputs. The frozen policy agreed on three. I chose send in two cases where spacing and the weekly cap held it back. For one agreed send I specified a neutral reminder at 21:00 without mentioning sensitive chat history. This was an applicant review of synthetic cases. I provided no message ratings.
