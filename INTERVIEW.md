# nudgelab interview practice

1. What does the comparison exclude?

   Read `eval/holdout/score.ts`, `eval/holdout/labels.author.json`.

2. Which policy changes wrong sends versus wrong silences?

   Read `src/engine/decide.ts`, `src/engine/baselines.ts`.

3. Why do the human denominators differ?

   Read `eval/review/score.ts`, `eval/review/sheet-1-should-we-send.csv`.

4. How are quiet hours handled across midnight?

   Read `src/engine/time.ts`, `test/engine.test.ts`.

5. Where does the API enforce input limits?

   Read `server/app.ts`, `server/validate.ts`, `test/server.test.ts`.
