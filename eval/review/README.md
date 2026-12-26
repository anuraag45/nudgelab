# Your independent review

40 random situations, drawn after the rules were frozen. Your answers are the only independent evidence this project can have, so do them before looking anywhere else.

**Do not open** `key-do-not-open.json`, `../holdout/labels.author.json` or `../holdout/RESULTS.md` until both sheets are done. Avoid the app's Evaluation page too.

1. Open `sheet-1-should-we-send.csv`. For each case write `send`, `nothing` or `either` under `your_decision`: should this person get any notification in the 24 hours after the decision time? Answer as a product manager would, or as the person would want. Add a reason where it was hard. Save as CSV.
2. Only then open `sheet-2-rate-messages.csv`. Each case lists what different approaches would do, in random order and unnamed. Rate every row `good`, `acceptable` or `unacceptable`.
3. Run `npm run review` from the project folder.

A partly filled sheet works too. If you only have time for one, do sheet 1.
