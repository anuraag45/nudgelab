# NudgeLab

NudgeLab is an independent product research project about when a wellbeing app should send a notification or stay quiet. The simulator shows what a synthetic user would see and why the policy chose to send, postpone or suppress it.

The project was developed in response to **Problem 2, Personalised Nudges**, in Wysa's Product & Insights Internship assessment. It has no affiliation with Wysa.

[Live demo](https://nudgelab.onrender.com/) · [Two-page case study](docs/CASE_STUDY.pdf) · [Two-minute walkthrough script](docs/DEMO_SCRIPT.md) · [AI disclosure](docs/AI_USAGE.md)

The live demo is on Render's free plan and may take about a minute to open after inactivity.

![NudgeLab simulator with a postponed notification and the rules behind it](docs/screenshots/simulator.png)

## Run locally

Requires Node 23.6 or later. No API keys or database.

```bash
npm ci
npm run build
npm start
```

Open [localhost:8787](http://localhost:8787). With Meera selected, jump to the suggested send time and open **Why am I seeing this?**. Compare Nisha's results after a sensitive conversation, then select Rohan to see a requested reminder held by the safety rule.

## What the evidence says

On 40 synthetic holdout states with 30 clear AI-authored labels, the context-aware policy matched 27 and the capped neutral reminder matched 23. The comparison excludes 10 ambiguous states. In the [recorded human review](eval/review/sheet-1-should-we-send.csv), the context-aware policy matched 3/5 decisions and the capped reminder matched 3/5. The reviewer and AI author agreed on 2/4 cases where both gave a definite answer. The message sheet has 0 ratings. These files cannot establish blinding or independent validation. The holdout supports investigating the rules for staying quiet first. Real helpfulness, annoyance and clinical effects remain unmeasured. [Evaluation report](docs/EVALUATION_REPORT.md) · [Research sources](docs/CITATIONS.md)

## Verify and deploy

```bash
npm run check
npm run holdout
npm run review
npm run test:e2e
```

The browser suite needs Chrome or Edge. Set `BROWSER_CHANNEL=msedge` to use Edge. The repository includes a [Render Blueprint](render.yaml) for a Docker web service. Connect the GitHub repository in Render and select the Blueprint. The Docker image listens on `PORT` (default `8787`) and exposes `/api/health`.

NudgeLab uses synthetic data and simulated delivery.

## Deployment

Render tracks the main branch of anuraag45/nudgelab and builds the repository Dockerfile. The health endpoint is /api/health.

The GitHub Checks workflow runs the regression suite, holdout evaluation, review scoring and end-to-end checks on each push.
