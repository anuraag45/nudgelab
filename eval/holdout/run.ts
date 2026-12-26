/** `npm run holdout`: writes RESULTS.md, which names individual cases. */
import { writeFileSync } from 'node:fs';
import { AUTHOR_LABELS, paired, scoreHoldout } from './score.ts';

const results = scoreHoldout();
const summary = [
  '| Approach | Matches the label | Sent when it should not | Silent when it should send | Sent (of 40) | With a privacy or pressure problem |',
  '|---|---|---|---|---|---|',
  ...results.map((a) => `| ${a.label} | ${a.agree}/${a.judged} | ${a.wrongSends} | ${a.wrongSilences} | ${a.sent} | ${a.copyProblems} |`),
].join('\n');
const lead = ['capped', 'generic'].map((other) => {
  const { better, worse } = paired(results, 'context', other);
  return `Against ${other}: context-aware right alone on ${better}, ${other} right alone on ${worse}.`;
}).join(' ');
const context = results.find((a) => a.id === 'context')!;
const misses = context.rows.filter((r) => r.wrong)
  .map((r) => `| ${r.id} | ${r.sent ? 'sent' : 'silent'} | ${r.want} | ${AUTHOR_LABELS[r.id]![1]} |`);

writeFileSync(new URL('./RESULTS.md', import.meta.url), `# Holdout results

**Do not read before filling the sheets in \`eval/review/\`.** It names the cases.

${summary}

${lead}

## Where the context-aware approach disagrees with the author's labels

| Case | It | Label | Label's reason |
|---|---|---|---|
${misses.join('\n') || '| none | | | |'}
`);
console.log(`${summary}\n${lead}`);
