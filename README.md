# NudgeLab

Should this person hear from us now? NudgeLab is a prototype that answers that for a chat-based wellbeing app: **send, postpone or suppress**, with the rules that decided it.

Independent product research on Problem 2 of Wysa's Product & Insights Internship brief. Not affiliated with or endorsed by Wysa. All people and conversations are synthetic. Not a medical device and not clinically validated.

![Simulator](docs/screenshots/simulator.png)

## Run it

Needs Node 23.6 or later. No API keys, database or environment setup.

```bash
npm ci
npm run build
npm start          # http://localhost:8787
```

For development run `npm run dev:api` and `npm run dev` in two terminals.

## Check it

```bash
npm test           # policy, 1,500 random users, server input handling
npm run eval       # regenerates the evaluation tables
npm run test:e2e   # browser test; needs Chrome (or set BROWSER_CHANNEL=msedge)
npm run pdf        # case study PDF; same browser requirement
```

## Try this

1. **Meera.** Press "Jump to send time". Compare the lock screen with the text after unlock.
2. **Nisha.** Compare the three approaches after a family argument.
3. **Rohan.** A requested reminder meets a safety hold.
4. **Priya.** Look at the 14-day strips. Then press "Next day" four times, jump to the send time and dismiss. The question moves inside the app.
5. **Evaluation.** Open square f10, the case that fails.

## What is here

| Path | Contents |
|---|---|
| `src/engine/` | The policy: a pure function `decide(profile, now)`, no dependencies |
| `eval/` | Rubric, scenarios, scorer, results, blind labelling sheet |
| `server/` | Small Node HTTP server, no dependencies |
| `src/web/` | React simulator and evaluation views |
| `.kiro/specs/nudgelab/` | Requirements, design, tasks |

## Documents

[Case study](docs/CASE_STUDY.md) ([PDF](docs/CASE_STUDY.pdf)) ·
[Product brief](docs/PRODUCT_BRIEF.md) ·
[User research](docs/USER_RESEARCH.md) ·
[PRD](docs/PRD.md) ·
[Decisions](docs/DECISIONS.md) ·
[Assumptions](docs/ASSUMPTIONS.md) ·
[Evaluation](docs/EVALUATION_REPORT.md) ·
[Experiment plan](docs/EXPERIMENT_PLAN.md) ·
[Safety and privacy](docs/SAFETY_AND_PRIVACY.md) ·
[AI usage](docs/AI_USAGE.md) ·
[Limitations](docs/LIMITATIONS.md)

## Deploy

The `Dockerfile` builds a single container that listens on `PORT` (default 8787).

```bash
docker build -t nudgelab .
docker run -p 8787:8787 nudgelab
```

`render.yaml` describes the same container for Render. Behind a reverse proxy set `TRUST_PROXY=1` so the rate limit uses the forwarded address. Leave it unset otherwise, since clients can forge that header.
