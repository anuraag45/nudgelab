# Submission pack

Drafts. Edit them into your own words and keep only claims you can defend in an interview.

## Application summary

> I chose Problem 2, personalised nudges. NudgeLab is a working prototype that decides for each person whether to send, postpone or suppress a notification, and shows why. The recommendation is to ship the rules for staying quiet first (neutral lock screen, caps, backoff, silence for people long gone, a hold after a risk flag), and to add follow-ups from chats only if an experiment shows they beat a capped neutral reminder.
>
> On 40 random situations drawn after the rules were frozen, it matched 27 of 30 clear send-or-not labels; the capped reminder matched 23. That gap could be chance, the labels were written by the AI that wrote the rules, and no user has seen it.
>
> **AI use:** I used an AI agent (Kiro with Claude) for research, design, code and drafting from my brief. [Say here what you personally checked, revised and rejected.]

## Links to include

- Live demo: [add after deploying]
- Repository: [add]
- Case study: `docs/CASE_STUDY.pdf`
- Video: [add]
- CV: [attach]

Send the case study, the link and the video. The other documents are an appendix for anyone who digs.

## Portfolio description

> **NudgeLab** (independent product research, 2026). A notification policy and simulator for a chat-based wellbeing app: explainable send, postpone and suppress decisions, consent controls, an offline evaluation with a random holdout and a stated bias audit, and an experiment plan. React, TypeScript, Node. Built with AI assistance. Not affiliated with Wysa, not clinically validated, synthetic data only.

## Before you send it

1. Fill the blinded sheets (`eval/review/README.md`) and run `npm run review`. Do this before reading the evaluation report.
2. Open the sources in `CITATIONS.md`, at least the four linked from the case study.
3. Read the recommendation and the decisions table. Change anything you disagree with.
4. Fill in the last section of `AI_USAGE.md`, replace "to be completed before submission" in `CASE_STUDY.md` with what you did, and run `npm run pdf`. Check it is still two pages.
5. Deploy and check it on your own phone.
6. Record the video.
7. Be ready to answer: why these thresholds, why should a risk flag cancel a requested reminder, what would make you kill follow-ups, and why should anyone believe 27 of 30?

## Putting the demo online

1. Create a GitHub repository and push this folder to it. The holdout labels and the review key are in the repository, so finish your blinded review first.
2. In Render, choose New, then Blueprint, and pick the repository. It reads `render.yaml`.
3. Open the URL and check all three pages. A free instance sleeps when idle, so open it shortly before anyone reviews it.

The container has not been built locally, because Docker was not running. The same files were run without `node_modules` and served correctly.
