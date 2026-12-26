/** Scores every approach on the random holdout. Only "send or not" is judged; the copy checks run on whatever is sent. */
import { readFileSync } from 'node:fs';
import type { Profile } from '../../src/engine/types.ts';
import { APPROACHES, copyProblems, firstDelivery } from '../score.ts';

export interface Case { id: string; now: string; profile: Profile }
export type Label = 'yes' | 'no' | 'either';

const read = (name: string) => JSON.parse(readFileSync(new URL(name, import.meta.url), 'utf8'));
export const CASES: Case[] = read('./cases.json');
export const AUTHOR_LABELS: Record<string, [Label, string]> = read('./labels.author.json');

/** Cases where only one of two approaches matches the label. */
export function paired(results: ReturnType<typeof scoreHoldout>, a: string, b: string) {
  const rows = (id: string) => results.find((x) => x.id === id)!.rows;
  const other = rows(b);
  const judged = rows(a).map((row, i) => [row, other[i]!] as const).filter(([row]) => row.want !== 'either');
  return { better: judged.filter(([x, y]) => !x.wrong && y.wrong).length, worse: judged.filter(([x, y]) => x.wrong && !y.wrong).length };
}

export function scoreHoldout() {
  return APPROACHES.map(({ id, label, run }) => {
    const rows = CASES.map((c) => {
      const sent = firstDelivery(run, c.profile, c.now);
      const want = AUTHOR_LABELS[c.id]![0];
      const wrong = want === 'yes' ? !sent : want === 'no' ? Boolean(sent) : false;
      return { id: c.id, want, sent: Boolean(sent), wrong, problems: sent ? copyProblems(c.profile, sent.nudge) : [] };
    });
    const judged = rows.filter((r) => r.want !== 'either');
    return {
      id, label, rows,
      agree: judged.filter((r) => !r.wrong).length,
      judged: judged.length,
      wrongSends: judged.filter((r) => r.wrong && r.sent).length,
      wrongSilences: judged.filter((r) => r.wrong && !r.sent).length,
      sent: rows.filter((r) => r.sent).length,
      copyProblems: rows.filter((r) => r.problems.length).length,
    };
  });
}
