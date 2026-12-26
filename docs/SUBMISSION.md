# Submission pack

Drafts. Edit them into your own words and keep only claims you can defend in an interview.

## Application summary

> I chose Problem 2, personalised nudges. NudgeLab is a working prototype that decides for each person whether to send, postpone or suppress a notification, and shows the rules behind the decision. The main choices: a lock screen that never names a topic or mood, a safety hold after a flagged conversation, backing off when people do not respond, and treating silence as a normal outcome.
>
> I compared it with a scheduled reminder and an engagement-optimised approach on 73 synthetic scenarios. It stayed quiet in all 27 cases where it should, against 4 for each alternative, and missed one useful nudge. These results show the prototype follows its own policy. They are not evidence that it helps users, and no users have tested it. The experiment plan says how I would find out.
>
> **AI use:** I used an AI agent (Kiro with Claude) for research, code and drafting from my brief. [Say here what you personally checked, changed and rejected. See `AI_USAGE.md`.]

## Links to include

- Live demo: [add after deploying]
- Repository: [add]
- Case study: `docs/CASE_STUDY.pdf`
- Video: [add]
- CV: [attach]

## Portfolio description

> **NudgeLab** (independent product research, 2026). Notification policy and simulator for a chat-based wellbeing app: consent-aware, explainable send, postpone and suppress decisions; an offline evaluation on 73 synthetic scenarios with a stated rubric and failure analysis; and an experiment plan with a no-nudge holdout. React, TypeScript, Node. Built with AI assistance. Not affiliated with Wysa, not clinically validated, synthetic data only.

## Before you send it

1. Label a sample of `eval/labelling-sheet.csv` without looking at the answers. Note disagreements.
2. Open each source in `USER_RESEARCH.md`.
3. Click through the live demo on your phone.
4. Fill in the last section of `AI_USAGE.md`, replace "to be completed before submission" at the end of `CASE_STUDY.md`, and run `npm run pdf`.
5. Be ready to answer: why these thresholds, why does f10 fail, why should a safety hold override a requested reminder, and what would make you kill the feature?

## Putting the demo online

1. Create a GitHub repository and push this folder to it.
2. In Render, choose New, then Blueprint, and pick the repository. It reads `render.yaml`.
3. Open the URL it gives you and check the Simulator and Evaluation pages. A free instance sleeps when idle, so open it shortly before anyone reviews it.

The container has not been built locally, because Docker was not running. The same files were run without `node_modules` and served correctly.
