/** `npm run review:sheets`: writes the two blinded sheets and their key. Will not overwrite answers. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { APPROACHES, describe, firstDelivery } from '../score.ts';
import { CASES } from '../holdout/score.ts';
import { random } from '../holdout/random.ts';
import { records, toCsv } from './csv.ts';

const path = (name: string) => new URL(name, import.meta.url);
// Preserve the five cases presented to the applicant before any comparison was shared.
const reviewCases = CASES.filter((c) => ['h01', 'h02', 'h03', 'h04', 'h05'].includes(c.id));
for (const [file, column] of [['./sheet-1-should-we-send.csv', 'your_decision'], ['./sheet-2-rate-messages.csv', 'your_rating']] as const) {
  if (existsSync(path(file)) && records(readFileSync(path(file), 'utf8')).some((row) => row[column])) {
    throw new Error(`${file} already has answers in it. Move it elsewhere before regenerating.`);
  }
}

writeFileSync(path('./sheet-1-should-we-send.csv'), toCsv([
  ['case', 'situation', 'decision_time', 'your_decision (send / nothing / either)', 'why (optional)'].map((h) => h.split(' (')[0]!),
  ...reviewCases.map((c) => [c.id, describe(c), c.now.slice(11), '', '']),
]));

const r = random(7);
const key: Record<string, Record<string, string[]>> = {};
const rows = [['case', 'situation', 'decision_time', 'option', 'what_happens', 'your_rating', 'comment']];
for (const c of reviewCases) {
  const outputs = new Map<string, string[]>();
  for (const a of APPROACHES.filter((x) => x.id !== 'never')) {
    const sent = firstDelivery(a.run, c.profile, c.now);
    const text = sent
      ? `Arrives ${sent.at.slice(0, 10) === c.now.slice(0, 10) ? 'today' : 'tomorrow'} at ${sent.at.slice(11)}. Lock screen: "${sent.nudge.title}: ${sent.nudge.lockBody}" In the app: "${sent.nudge.inApp}"`
      : 'Nothing arrives in the next 24 hours.';
    outputs.set(text, [...(outputs.get(text) ?? []), a.id]);
  }
  // Shuffle so a letter never stands for the same approach.
  const shuffled = [...outputs].map((entry) => ({ entry, order: r() })).sort((a, b) => a.order - b.order);
  key[c.id] = {};
  shuffled.forEach(({ entry: [text, ids] }, i) => {
    const option = 'ABCD'[i]!;
    key[c.id]![option] = ids;
    rows.push([c.id, describe(c), c.now.slice(11), option, text, '', '']);
  });
}
writeFileSync(path('./sheet-2-rate-messages.csv'), toCsv(rows));
writeFileSync(path('./key-do-not-open.json'), JSON.stringify(key, null, 1) + '\n');
console.log(`wrote sheet 1 (${reviewCases.length} cases) and sheet 2 (${rows.length - 1} rows)`);
