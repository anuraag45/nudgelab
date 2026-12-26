import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv, records, toCsv } from '../eval/review/csv.ts';
import { CASES, AUTHOR_LABELS, scoreHoldout } from '../eval/holdout/score.ts';

test('a sheet survives a round trip through a spreadsheet', () => {
  const rows = [['case', 'note'], ['h01', 'said "no", then, a comma'], ['h02', 'two\nlines']];
  assert.deepEqual(parseCsv(toCsv(rows)), rows);
  assert.deepEqual(parseCsv('\uFEFFcase;your_decision\r\nh01;send\r\n'), [['case', 'your_decision'], ['h01', 'send']]);
  assert.equal(records('case,your_decision\r\nh01, nothing \r\n')[0]!.your_decision, 'nothing');
});

test('every holdout case has a label and every approach is scored on all of them', () => {
  assert.equal(CASES.length, 40);
  for (const c of CASES) assert.ok(['yes', 'no', 'either'].includes(AUTHOR_LABELS[c.id]![0]), c.id);
  for (const a of scoreHoldout()) assert.equal(a.rows.length, CASES.length);
});
