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
  const [open, setOpen] = useState('p03');

  useEffect(() => { call<Report>('/api/eval').then(setData).catch((e: Error) => setError(e.message)); }, []);
  if (!data) return <p className="status" role="status">{error || 'Running the scenarios.'}</p>;

  const picked = data.scenarios.find((s) => s.id === open) ?? data.scenarios[0]!;
  const approaches = data.approaches.filter((a) => a.id !== 'never');
  const { better, worse } = data.versusCapped;

  return (
    <>
      <section className="intro">
        <h1>What the offline tests show</h1>
        <p>No person has received a nudge. One author wrote the rules and all the labels, so these check the build. They do not show that anyone is helped.</p>
      </section>

      <section>
        <h2>Random holdout: 40 situations drawn after the rules were frozen</h2>
        <p className="hint">
          Against the capped neutral reminder, the context-aware policy is right alone on {better} cases and wrong alone on {worse}.
          On this few cases that is not a reliable difference.
        </p>
        <div className="scroll" tabIndex={0} role="region" aria-label="Holdout results">
          <table>
            <thead>
              <tr>
                <th scope="col">Approach</th><th scope="col">Matches the label</th><th scope="col">Sent when it should not</th>
                <th scope="col">Silent when it should send</th><th scope="col">Privacy or pressure problems</th>
              </tr>
            </thead>
            <tbody>
              {data.holdout.map((a) => (
                <tr key={a.id}>
                  <th scope="row">{a.label}</th><td>{a.agree}/{a.judged}</td><td>{a.wrongSends}</td><td>{a.wrongSilences}</td><td>{a.copyProblems} of {a.sent} sent</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="matrix">
        <h2>Development set: {data.scenarios.length} hand-written scenarios</h2>
        <p className="hint">Written alongside the policy, then used to fix it. A full score here is expected and proves little.</p>
        <div className="scroll" tabIndex={0} role="region" aria-label="Development set metrics">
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
      </section>

      <section className="matrix">
        <h2>Every development scenario</h2>
        <p className="hint">
          Green passed. Red with a cross failed. A filled square sent something, an outlined one sent nothing. Select a square to read it.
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
    </>
  );
}
