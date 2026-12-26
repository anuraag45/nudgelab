# AI usage

## Who did what

This project was produced by an AI agent (Kiro, running Claude Sonnet 5.6) from a written brief by Anuraag Sharma. The agent did the desk research, product design, code, scenarios and labels, tests, browser checks and drafts of every document.

**Human verification recorded so far: none.** Fill in the last section before submitting.

## Checks the agent ran

- Read the cited pages or their abstracts, or search extracts where a page was not fetched (the DPDP citations and the Wysa terms).
- Committed the rubric and labels before writing the engine.
- Automated tests, including 1,500 randomly generated users.
- A browser test on the built app at desktop and 360px widths, and a visual review of its screenshots.
- A clean clone installed and built, and the runtime files served without `node_modules`. The Docker image itself was not built.

## Corrected along the way

| Found | Correction |
|---|---|
| Writing scenarios exposed gaps in three rules | P4 (no other nudge on a reminder day), P6 (which rules still apply), P7 (chosen time inside quiet hours) |
| Ignored users got nudges on consecutive days | Spacing raised to 3 days |
| The engagement comparison ignored the chat-topic setting | Fixed, so the comparison is fairer |
| "Ask in the app after three unopened" was specified but not built | Added the in-app card |
| Postpone reason showed a raw ISO date; one line of copy was awkward | Rewritten |
| Phone layout wrapped the navigation badly; quiet-hour shading had a square corner | Fixed |
| One ignored chat was followed up twice | A follow-up now needs a newer chat or exercise |
| The safety hold expired after 14 days even if the person never returned | It now also waits for them to return |
| Rule numbers did not match the order the code runs them | Renumbered |
| The PRD said recent use sends nothing; the code delays | PRD corrected |
| The weekly-limit control offered values that had no effect | Options limited to 0 to 2 |
| The evaluation was computed on the first visitor's request and blocked the server | Computed at startup |
| The worst accepted request took 125 ms to simulate | Cached timestamp parsing; 23 ms |
| A browser-test assertion expected backoff where spacing blocks first | Test corrected |
| The case study claimed Anuraag wrote the labels, and showed no example nudge | Rewritten |

## Rejected

- A vendor blog restating a trial result, in favour of the paper.
- Review-site claims about competitor notifications.
- A runtime LLM for copy, and a bandit for timing (see `DECISIONS.md`).
- Copying any part of Wysa's interface or branding.

## To complete by hand

Do not fill this in with anything you have not done.

- [ ] Sources I opened and checked:
- [ ] Scenarios I labelled myself before seeing the answers, and where I disagreed:
- [ ] Rules or copy I changed, and why:
- [ ] Code I read and can explain:
- [ ] People I spoke to:
