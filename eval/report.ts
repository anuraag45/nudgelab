/** One object with every evaluation result, used by the CLI and by GET /api/eval. */
import { APPROACHES, describe, measure } from './score.ts';
import { SCENARIOS } from './scenarios.ts';
import { paired, scoreHoldout } from './holdout/score.ts';

export function report() {
  const runs = APPROACHES.map((a) => ({ id: a.id, label: a.label, ...measure(a.run) }));
  const holdout = scoreHoldout();
  return {
    // Totals only: the per-case labels stay out of the app so a reviewer can label blind.
    holdout: holdout.map(({ rows, ...totals }) => totals),
    versusCapped: paired(holdout, 'context', 'capped'),
    approaches: runs.map(({ id, label, metrics }) => ({ id, label, metrics })),
    scenarios: SCENARIOS.map((s, i) => ({
      id: s.id, group: s.group, title: s.title, state: describe(s), expect: s.expect,
      outcomes: Object.fromEntries(runs.map((r) => [r.id, r.results[i]!.out])),
    })),
  };
}

export type Report = ReturnType<typeof report>;
