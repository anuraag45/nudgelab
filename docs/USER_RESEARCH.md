# User research

Desk research only, done on 26 December 2026. **No users were interviewed or surveyed.** Personas, pain points and jobs below are hypotheses. Source findings are paraphrased.

## Verified findings

| Finding | Source | What it does not tell us |
|---|---|---|
| In a micro-randomised trial with 350 new users of an alcohol-reduction app, a notification made opening the app in the next hour 3.5 times as likely (95% CI 2.91 to 4.25). Time to disengagement did not differ significantly between sending a fixed daily notification, a varied set, or none. | [Bell et al., JMIR mHealth, 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10337295/) | A different behaviour and population. The long-term comparison fell short of its planned sample. |
| In a small exploratory trial of a stress app, sensor-timed delivery showed no meaningful advantage over fixed times. Some participants were put off by repetitive content. | [Morrison et al., PLOS ONE, 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5207732/) | Underpowered. The authors call it hypothesis generating. |
| Activity suggestions raised step counts, and the effect shrank over a six-week study (walking suggestions: 107% more steps in the following 30 minutes at the start, 24% on average). | [Klasnja et al., 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6401341/) | 44 adults, physical activity rather than mental health. |
| Delivering phone notifications in three daily batches improved self-reported stress and attention. Turning them off completely raised anxiety. | [Authors' summary of Fitz et al., 2019](https://communities.springernature.com/posts/batching-notifications-can-improve-attention-well-being-and-productivity) | All phone notifications over two weeks, not one app's. |
| Across 93 mental health apps, median 30-day retention was 3.3%. | [Baumel et al., JMIR, 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6785720/) | Panel data from 2017 to 2018, Android only. |
| AI companion apps often answer a goodbye with guilt or fear of missing out. These lines raised engagement in experiments and also raised perceived manipulation and intent to leave. | [De Freitas et al., preprint, 2025](https://arxiv.org/abs/2508.19258) | Read as a preprint. About farewells, not notifications. |
| Apple says push notifications must not be required for an app to work and should not carry sensitive personal information. | [App Review Guideline 4.5.4](https://developer.apple.com/app-store/review/guidelines/) | |
| On Android 13 and later, notifications are off for new installs until the person grants permission. | [Android developer docs](https://developer.android.com/develop/ui/views/notifications/notification-permission) | |

## Wysa, from public material

- The [privacy policy](https://legal.wysa.io/) says the app stores reminder and notification choices and times, detects themes, feelings and mood in conversations, keeps memory of past context, runs classifiers for signs of risk, and offers a weekly report. Institutions receive usage reports only as totals for groups larger than 10, except in services where an institution's clinicians support the person directly.
- The [App Store listing](https://apps.apple.com/us/app/wysa-mental-wellbeing-ai/id1166585565) describes anonymous use and self-help techniques drawn from CBT and DBT.
- The research found no public description of how Wysa chooses when to notify. Nothing in NudgeLab should be read as a claim about Wysa's current behaviour.

So the signals NudgeLab assumes (activity, topic tags, a risk flag, reminder settings) plausibly exist already. That is an inference to confirm with the team.

## Other products

| Product | What is documented | Lesson taken |
|---|---|---|
| Headspace | People switch meditation reminders on and pick time and frequency ([help centre](https://help.headspace.com/hc/en-us/articles/115008276788-How-can-I-set-up-Reminders)) | A chosen time is the baseline to respect. |
| Duolingo | A bandit algorithm picks daily reminder copy, reported at +0.5% daily actives and +2% new-user retention ([KDD 2020 abstract](https://www.kdd.org/kdd2020/accepted-papers/view/a-sleeping-recovering-bandit-algorithm-for-optimizing-recurring-notificatio.html)) | Useful technique, engagement objective. Any bandit here should sit inside safety rules and optimise helpfulness. |
| Woebot | Consumer app [retired on 30 June 2025](https://woebothealth.com/faq/) | Not a live comparator. |

## Proto-personas (hypotheses)

| Persona | Situation | Job to be done | Likely pain |
|---|---|---|---|
| New and unsure (Meera) | Installed during a stressful week, tried one exercise | "When I am not sure this is for me, show me one thing worth returning to" | Generic pings before she trusts the app |
| Nightly routine (Arjun) | Already has a habit | "Do not interrupt what already works" | Reminders for something he was about to do |
| Occasional (Sana) | Comes when things pile up | "When something is on my mind, remind me there is a place for it" | Messages at bad times, or naming the problem on screen |
| Drifted away (Dev) | Nothing for weeks | "If I come back, do not make me explain" | Guilt and "we miss you" |
| Wants quiet (Priya) | Keeps swiping away | "Take the hint" | Having to hunt for the off switch |
| Privacy first (Kabir) | Shares little, chose a time | "Use only what I told you to use" | Signs that the app is reading behaviour |

## Hypotheses

| ID | Hypothesis | How to test |
|---|---|---|
| H1 | Specific, consented follow-ups lead to more helpful sessions than a fixed daily reminder | Experiment in `EXPERIMENT_PLAN.md` |
| H2 | A neutral lock screen costs some opens and reduces reports of discomfort | Interviews, then a test among users who opted into previews |
| H3 | Backing off after two unopened nudges keeps more push permissions than daily sending | Permission revocation by arm |
| H4 | Daily users see routine reminders as noise | Interview daily users; dismiss rate |
| H5 | People want to choose the time more than they want it predicted | Preference picker uptake; interviews |

## Interview guide (not yet run)

Five to eight adults who use a wellbeing app, 30 minutes each, with consent. Do not ask about their mental health history.

1. Tell me about the last notification from a wellbeing app that you remember. What did you do?
2. Who else might see your lock screen? What would you not want them to see?
3. Show three lock screen lines. What does each one assume about you?
4. Show "You mentioned work recently." Is this helpful, neutral or uncomfortable? Why?
5. When should an app stop messaging you?
6. You have not opened it for three weeks. What would you want to happen?

Stop and offer support resources if someone becomes distressed. A clinician should review the guide first.
