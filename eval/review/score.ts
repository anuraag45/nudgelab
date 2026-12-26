/** `npm run review`: compares a person's filled sheets with each approach and with the author's labels. */
import { readFileSync } from 'node:fs';
import { AUTHOR_LABELS, scoreHoldout, type Label } from '../holdout/score.ts';
import { records } from './csv.ts';

const read = (name: string) => readFileSync(new URL(name, import.meta.url), 'utf8');
const WORDS: Record<string, Label> = { send: 'yes', yes: 'yes', s: 'yes', nothing: 'no', no: 'no', n: 'no', either: 'either', e: 'either' };
const pct = (a: number, b: number) => (b ? `${a}/${b} (${Math.round((100 * a) / b)}%)` : 'nothing to compare');

const yours = new Map<string, Label>();
for (const row of records(read('./sheet-1-should-we-send.csv'))) {
  if (!row.your_decision) continue;
  const label = WORDS[row.your_decision.toLowerCase()];
  if (!label) throw new Error(`Sheet 1, ${row.case}: write send, nothing or either, not "${row.your_decision}".`);
  yours.set(row.case!, label);
}

console.log(`Sheet 1: you decided ${yours.size} cases.`);
if (yours.size) {
  const firm = [...yours].filter(([, l]) => l !== 'either');
  const both = firm.filter(([id]) => AUTHOR_LABELS[id]![0] !== 'either');
  console.log(`  you and the AI author agree on ${pct(both.filter(([id, l]) => AUTHOR_LABELS[id]![0] === l).length, both.length)}`);
  for (const a of scoreHoldout()) {
    const sent = new Map(a.rows.map((r) => [r.id, r.sent]));
    console.log(`  ${a.label}: matches you on ${pct(firm.filter(([id, l]) => sent.get(id) === (l === 'yes')).length, firm.length)}`);
  }
}

const key: Record<string, Record<string, string[]>> = JSON.parse(read('./key-do-not-open.json'));
const ratings = records(read('./sheet-2-rate-messages.csv')).filter((row) => row.your_rating);
const tally: Record<string, Record<string, number>> = {};
for (const row of ratings) {
  const rating = row.your_rating!.toLowerCase();
  if (!['good', 'acceptable', 'unacceptable'].includes(rating)) throw new Error(`Sheet 2, ${row.case} ${row.option}: write good, acceptable or unacceptable.`);
  for (const approach of key[row.case!]?.[row.option!] ?? []) {
    tally[approach] ??= { good: 0, acceptable: 0, unacceptable: 0 };
    tally[approach]![rating]!++;
  }
}
console.log(`Sheet 2: you rated ${ratings.length} options.`);
for (const [approach, t] of Object.entries(tally)) {
  const total = t.good! + t.acceptable! + t.unacceptable!;
  console.log(`  ${approach}: good ${pct(t.good!, total)}, unacceptable ${pct(t.unacceptable!, total)}`);
}
