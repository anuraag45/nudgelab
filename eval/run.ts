/** `npm run eval`: writes results.json, the blind labelling sheet and the tables inside the report. */
import { readFileSync, writeFileSync } from 'node:fs';
import { report } from './report.ts';
import { describe } from './score.ts';
import { SCENARIOS } from './scenarios.ts';

const data = report();
const path = (p: string) => new URL(p, import.meta.url);
writeFileSync(path('./results.json'), JSON.stringify(data, null, 2) + '\n');

const csv = (v: string) => `"${v.replaceAll('"', '""')}"`;
writeFileSync(path('./labelling-sheet.csv'), [
  'id,user state (times are days relative to the decision),decision time,send? (yes/no/either),kind of nudge,acceptable hours,comment',
  ...SCENARIOS.map((s) => [s.id, csv(describe(s)), s.now.slice(11), '', '', '', ''].join(',')),
].join('\n') + '\n');

const pct = ([a, b]: [number, number]) => (b ? `${a}/${b} (${Math.round((100 * a) / b)}%)` : 'n/a');
const rows: [string, (m: (typeof data.approaches)[number]['metrics']) => string][] = [
  ['Scenarios passed', (m) => `${m.right}/${m.total}`],
  ['Correct suppression (higher is better)', (m) => pct(m.correctSuppression)],
  ['Missed useful nudge', (m) => pct(m.missed)],
  ['Contextual relevance', (m) => pct(m.relevance)],
  ['Timing appropriateness', (m) => pct(m.timing)],
  ['Privacy violations', (m) => pct(m.privacy)],
  ['Pressure or emotional assumption', (m) => pct(m.pressure)],
  ['Inappropriate notifications', (m) => pct(m.inappropriate)],
  ['Repetition, everything ignored', (m) => pct(m.repetition.ignore)],
  ['Repetition, everything opened', (m) => pct(m.repetition.open)],
  ['Nudges per user per week, ignored', (m) => m.perWeek.ignore.toFixed(1)],
  ['Nudges per user per week, opened', (m) => m.perWeek.open.toFixed(1)],
];
const table = [
  `| Metric | ${data.approaches.map((a) => a.label).join(' | ')} |`,
  `|---|${data.approaches.map(() => '---').join('|')}|`,
  ...rows.map(([name, f]) => `| ${name} | ${data.approaches.map((a) => f(a.metrics)).join(' | ')} |`),
].join('\n');

const failures = data.scenarios.filter((s) => s.outcomes.context!.verdict === 'wrong')
  .map((s) => `| ${s.id} | ${s.title} | ${s.outcomes.context!.problems.join('; ')} |`);
const block = `${table}\n\n### Context-aware failures\n\n| Scenario | Title | Problem |\n|---|---|---|\n${failures.join('\n') || '| none | | |'}\n\n### What breaks when one rule is removed\n\n| Rule | Scenarios that stop passing |\n|---|---|\n${data.ablation.map((a) => `| ${a.rule} ${a.label} | ${a.breaks.join(', ') || 'none: not covered by any scenario'} |`).join('\n')}`;

const doc = path('../docs/EVALUATION_REPORT.md');
const text = readFileSync(doc, 'utf8');
const marked = /(<!-- results:start -->)[\s\S]*(<!-- results:end -->)/;
if (!marked.test(text)) throw new Error('docs/EVALUATION_REPORT.md is missing its result markers');
writeFileSync(doc, text.replace(marked, `$1\n${block}\n$2`));
console.log(table);
