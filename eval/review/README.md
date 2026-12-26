# Five-case applicant review

The applicant reviewed the first five cases from the frozen 40-case holdout in their original order. They cover neutral wording when chat-topic use is off, personalisation off with and without a chosen time, dormancy, spacing and the lapsed-user cap. These five judgments are a small product review. The full offline holdout remains in `../holdout/`.

For a fresh blinded review, use a separate checkout and a blank copy of the sheets. Avoid completed answers, the answer key, holdout labels and results, and the app's Evaluation page until you have recorded your own judgments.

1. Open `sheet-1-should-we-send.csv`. For each case write `send`, `nothing` or `either` under `your_decision`: should this person get any notification in the 24 hours after the decision time? Answer as a product manager would, or as the person would want. Add a reason where it was hard. Save as CSV.
2. Only then open `sheet-2-rate-messages.csv`. Each case lists what different approaches would do, in random order and unnamed. Rate every row `good`, `acceptable` or `unacceptable`.
3. Run `npm run review` from the project folder.

The submission uses the applicant's five decisions from Sheet 1. Sheet 2 is optional and has no applicant ratings.
