/** One object with every evaluation result, used by the CLI and by GET /api/eval. */
import { APPROACHES, ablation, describe, measure } from './score.ts';
import { SCENARIOS } from './scenarios.ts';

export function report() {
  const runs = APPROACHES.map((a) => ({ id: a.id, label: a.label, ...measure(a.run) }));
  return {
    approaches: runs.map(({ id, label, metrics }) => ({ id, label, metrics })),
    scenarios: SCENARIOS.map((s, i) => ({
      id: s.id, group: s.group, title: s.title, state: describe(s), expect: s.expect,
      outcomes: Object.fromEntries(runs.map((r) => [r.id, r.results[i]!.out])),
    })),
    ablation: ablation(),
  };
}

export type Report = ReturnType<typeof report>;
