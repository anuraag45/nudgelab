import { useEffect, useState } from 'react';
import type { Report } from '../../eval/report.ts';
import { call } from './api.ts';

const pct = ([a, b]: [number, number]) => (b ? `${Math.round((100 * a) / b)}% (${a}/${b})` : 'n/a');
type M = Report['approaches'][number]['metrics'];
const ROWS: [string, string, (m: M) => string][] = [
  ['Scenarios passed', 'higher', (m) => `${m.right}/${m.total}`],
  ['Correct suppression', 'higher', (m) => pct(m.correctSuppression)],
  ['Missed useful nudge', 'lower', (m) => pct(m.missed)],
  ['Contextual relevance', 'higher', (m) => pct(m.relevance)],
  ['Timing appropriateness', 'higher', (m) => pct(m.timing)],
  ['Privacy violations', 'lower', (m) => pct(m.privacy)],
  ['Pressure or emotional assumption', 'lower', (m) => pct(m.pressure)],
  ['Inappropriate notifications', 'lower', (m) => pct(m.inappropriate)],
  ['Repetition if everything is ignored', 'lower', (m) => pct(m.repetition.ignore)],
  ['Repetition if everything is opened', 'lower', (m) => pct(m.repetition.open)],
  ['Nudges per week if ignored', 'burden', (m) => m.perWeek.ignore.toFixed(1)],
  ['Nudges per week if opened', 'burden', (m) => m.perWeek.open.toFixed(1)],
];

export function Evaluation() {
  const [data, setData] = useState<Report | null>(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState('f10');

  useEffect(() => { call<Report>('/api/eval').then(setData).catch((e: Error) => setError(e.message)); }, []);
  if (!data) return <p className="status" role="status">{error || 'Running the scenarios.'}</p>;

  const picked = data.scenarios.find((s) => s.id === open) ?? data.scenarios[0]!;
  const approaches = data.approaches.filter((a) => a.id !== 'never');
  const most = Math.max(...data.ablation.map((a) => a.breaks.length), 1);

  return (
    <>
      <section className="intro">
        <h1>{data.scenarios.length} synthetic moments, three approaches</h1>
        <p>
          Offline results only. No live experiment has run. The context-aware engine follows the same policy the labels came from,
          so its score shows the code matches the spec. It does not show that people are helped.
        </p>
      </section>

      <div className="scroll">
        <table>
          <caption className="sr">Metrics by approach</caption>
          <thead>
            <tr><th scope="col">Metric</th>{data.approaches.map((a) => <th scope="col" key={a.id}>{a.label}</th>)}</tr>
          </thead>
          <tbody>
            {ROWS.map(([name, better, value]) => (
              <tr key={name}>
                <th scope="row">{name}{better !== 'burden' && <small>{better} is better</small>}</th>
                {data.approaches.map((a) => <td key={a.id} className={a.id === 'context' ? 'ours' : ''}>{value(a.metrics)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="matrix">
        <h2>Every scenario</h2>
        <p className="hint">
          Green passed, red failed. A filled square sent something, an outlined one sent nothing. Select a square to read it.
        </p>
        {approaches.map((a) => (
          <div key={a.id} className="matrix-row">
            <h3>{a.label}</h3>
            <div className="cells">
              {data.scenarios.map((s) => {
                const o = s.outcomes[a.id]!;
                return (
                  <button
                    type="button" key={s.id} aria-pressed={s.id === picked.id}
                    className={`cell ${o.verdict} ${o.delivered ? 'sent' : 'silent'}`}
                    aria-label={`${a.label}, ${s.id} ${s.title}: ${o.verdict === 'right' ? 'passed' : 'failed'}`}
                    title={`${s.id} ${s.title}`} onClick={() => setOpen(s.id)}
                  />
                );
              })}
            </div>
          </div>
        ))}
        <div className="detail" aria-live="polite">
          <h3>{picked.id}: {picked.title}</h3>
          <p>{picked.state}</p>
          <p><b>Expected:</b> {picked.expect.deliver === 'yes' ? 'a nudge' : picked.expect.deliver === 'no' ? 'nothing' : 'either is acceptable'}. <b>Reason:</b> {picked.expect.why}. <a href="#/rules">Rule list</a></p>
          <div className="three">
            {approaches.map((a) => {
              const o = picked.outcomes[a.id]!;
              return (
                <article key={a.id}>
                  <h4>{a.label}</h4>
                  <p className={`tag ${o.verdict}`}>{o.verdict === 'right' ? 'Passed' : 'Failed'}</p>
                  {o.delivered ? <p>{o.delivered.at.slice(11)}: "{o.delivered.inApp}"</p> : <p>Sent nothing.</p>}
                  {o.problems.length > 0 && <ul>{o.problems.map((p) => <li key={p}>{p}</li>)}</ul>}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="ablation">
        <h2>Which rules earn their place</h2>
        <p className="hint">Scenarios that stop passing when one rule is switched off. A rule with none is not tested by this set.</p>
        <ul>
          {data.ablation.map((a) => (
            <li key={a.rule}>
              <span>{a.rule} {a.label}</span>
              <span className="bar"><i style={{ width: `${(a.breaks.length / most) * 100}%` }} /></span>
              <span>{a.breaks.length ? a.breaks.join(', ') : 'none'}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
