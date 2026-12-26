import { useEffect, useState } from 'react';
import type { Decision, Profile, Reaction, Settings } from '../engine/types.ts';
import type { Sent } from '../engine/simulate.ts';
import { DAY, at, dayOf, hourOf, iso, ms } from '../engine/time.ts';
import { call, type Changes, type Compared, type SimEvent } from './api.ts';
import { DayStrip } from './DayStrip.tsx';

const START = at(0, 9);
const NONE: Changes = { settings: {}, events: [], history: [] };
const APPROACHES = [
  ['context', 'Context-aware'], ['capped', 'Capped neutral reminder'], ['engagement', 'Engagement-driven'], ['generic', 'Daily reminder'],
] as const;
const VERB = { send: 'Send', postpone: 'Postpone', suppress: 'Suppress' } as const;
const weekday = (t: string) => new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'UTC' }).format(ms(t));
const dayOffset = (t: string) => Math.round((ms(`${dayOf(t)}T00:00`) - ms(at(0, 0))) / DAY);
const relative = (t: string, now: string) => {
  const days = Math.round((ms(`${dayOf(now)}T00:00`) - ms(`${dayOf(t)}T00:00`)) / DAY);
  return `${days === 0 ? 'today' : days === 1 ? 'yesterday' : days < 0 ? `in ${-days} days` : `${days} days ago`}, ${t.slice(11)}`;
};

export function Simulator({ onHour }: { onHour: (h: number) => void }) {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [id, setId] = useState('meera');
  const [now, setNow] = useState(START);
  const [changes, setChanges] = useState<Changes>(NONE);
  const [result, setResult] = useState<Compared<Decision> | null>(null);
  const [ahead, setAhead] = useState<Compared<Sent[]> | null>(null);
  const [reaction, setReaction] = useState<'ignored' | 'opened' | 'dismissed'>('ignored');
  const [error, setError] = useState('');
  const [wide] = useState(() => matchMedia('(min-width: 721px)').matches);

  useEffect(() => { call<Profile[]>('/api/profiles').then(setProfiles).catch((e: Error) => setError(e.message)); }, []);
  useEffect(() => { onHour(hourOf(now)); }, [now, onHour]);

  useEffect(() => {
    const abort = new AbortController();
    const body = { profileId: id, now, ...changes };
    const timer = setTimeout(() => {
      Promise.all([
        call<Compared<Decision>>('/api/decide', body, abort.signal),
        call<Compared<Sent[]>>('/api/simulate', { ...body, reaction }, abort.signal),
      ]).then(([d, s]) => { setResult(d); setAhead(s); setError(''); })
        .catch((e: Error) => { if (e.name !== 'AbortError') setError(e.message); });
    }, 90);
    return () => { clearTimeout(timer); abort.abort(); };
  }, [id, now, changes, reaction]);

  const profile = profiles.find((p) => p.id === id);
  if (!profile) return <p className="status" role="status">{error || 'Loading the synthetic people.'}</p>;

  const settings: Settings = { ...profile.settings, ...changes.settings };
  const decision = result?.context;
  const nudge = decision?.nudge;
  const choose = (next: string) => { setId(next); setNow(START); setChanges(NONE); setResult(null); setAhead(null); };
  const set = (patch: Partial<Settings>) => setChanges((c) => ({ ...c, settings: { ...c.settings, ...patch } }));
  const addEvent = (e: Omit<SimEvent, 'at'>) => setChanges((c) => ({ ...c, events: [...c.events, { ...e, at: now }].slice(-50) }));
  const react = (r: Reaction) => {
    if (!nudge) return;
    setChanges((c) => ({
      ...c,
      history: [...c.history, { at: now, templateId: nudge.templateId, category: nudge.category, reaction: r }].slice(-100),
      events: r === 'opened' ? [...c.events, { type: 'open' as const, at: now }].slice(-50) : c.events,
    }));
  };

  const activity = [...profile.activity, ...changes.events.filter((e) => e.type === 'open' || e.type === 'tool').map((e) => ({ at: e.at, kind: e.type, tool: e.tool }))];
  const uses = activity.filter((a) => ms(a.at) <= ms(now) && ms(now) - ms(a.at) < 14 * DAY).map((a) => a.at);
  const chats = [
    ...profile.conversations,
    ...changes.events.filter((e) => e.type === 'chat' || e.type === 'risk').map((e) => ({ at: e.at, topics: e.topic ? [e.topic] : [], text: '(added by you)', riskFlag: e.type === 'risk' })),
  ].sort((a, b) => ms(b.at) - ms(a.at));
  const sentBefore = [...profile.history, ...changes.history].sort((a, b) => ms(b.at) - ms(a.at));
  const step = (amount: number) => setNow(iso(ms(now) + amount));
  // Three unopened in a row stops push (P11). The question moves inside the app.
  const lastThree = sentBefore
    .filter((h) => h.category !== 'requested_reminder' && h.reaction !== null && ms(h.at) <= ms(now) && ms(h.at) > (settings.resumedAt ? ms(settings.resumedAt) : 0))
    .slice(0, 3);
  const stopped = lastThree.length === 3 && lastThree.every((h) => h.reaction !== 'opened');
  const until = decision?.action === 'postpone' ? ` until ${decision.scheduledFor!.slice(11)}` : '';

  return (
    <>
      <section className="intro">
        <h1>Should this person hear from us now?</h1>
        <p>Pick someone, drag the day, and change what they allow. The card under the phone is what the person would see; the rest shows why.</p>
      </section>

      <div className="people" role="group" aria-label="Simulated people">
        {profiles.map((p) => (
          <button type="button" key={p.id} aria-pressed={p.id === id} onClick={() => choose(p.id)}>
            <b>{p.name}</b>
            <span>{p.journey}</span>
          </button>
        ))}
      </div>
      <p className="who">{profile.note}</p>
      {error && <p className="error" role="alert">{error}</p>}

      <DayStrip
        now={now} settings={settings} uses={uses} onChange={setNow}
        marker={decision?.scheduledFor && decision.action !== 'suppress' ? { at: decision.scheduledFor, kind: decision.action } : null}
      />
      <div className="clock">
        <p><b>{weekday(now)} {now.slice(11)}</b> <span>day {dayOffset(now)} of the simulation</span></p>
        <button type="button" onClick={() => step(-DAY)}>Previous day</button>
        <button type="button" onClick={() => step(DAY)}>Next day</button>
        <button type="button" disabled={decision?.action !== 'postpone'} onClick={() => decision?.scheduledFor && setNow(decision.scheduledFor)}>
          Jump to send time
        </button>
        <button type="button" onClick={() => choose(id)}>Reset this person</button>
      </div>

      <div className="bench">
        <section className="phone">
          <h2 className="sr">What {profile.name} would see</h2>
          <div className="glass">
            <p className="glass-time">{now.slice(11)}</p>
            <p className="glass-date">{weekday(now)}</p>
            {decision?.action === 'send' && nudge ? (
              <div className="note" key={`${nudge.templateId}-${now}`}>
                <b>{nudge.title}</b>
                <p>{nudge.lockBody}</p>
              </div>
            ) : (
              <p className="quietly">{decision?.action === 'postpone' ? `Nothing yet. Due ${relative(decision.scheduledFor!, now)}.` : 'No notification.'}</p>
            )}
          </div>
          {decision?.action === 'send' && (
            <div className="reactions" role="group" aria-label="How do they react?">
              <button type="button" className="primary" onClick={() => react('opened')}>Open</button>
              <button type="button" onClick={() => react('dismissed')}>Dismiss</button>
              <button type="button" onClick={() => react('ignored')}>Ignore</button>
              <button type="button" onClick={() => react('not_helpful')}>Not helpful</button>
            </div>
          )}
          {stopped && (
            <div className="inapp">
              <h3>Shown inside the app, not pushed</h3>
              <p>You have not opened the last few, so we stopped sending them. Want them back?</p>
              <button type="button" onClick={() => set({ pausedUntil: null, resumedAt: now })}>Start sending them again</button>
            </div>
          )}
          {nudge && (
            <div className="inapp">
              <h3>{decision.action === 'send' ? 'After unlock' : 'What is waiting, after unlock'}</h3>
              <p>{nudge.inApp}</p>
              <details>
                <summary>Why am I seeing this?</summary>
                <p>{nudge.why}</p>
              </details>
              {nudge.category !== 'requested_reminder' && (
                <div className="row">
                  {nudge.category === 'topic_follow_up' && <button type="button" onClick={() => set({ useChatTopics: false })}>Stop using my chats</button>}
                  <button type="button" onClick={() => set({ maxPerWeek: 0 })}>Stop suggestions</button>
                </div>
              )}
            </div>
          )}
          {changes.settings.maxPerWeek === 0 && (
            <div className="inapp" role="status">
              <p>Suggestions are off. Reminders you set still arrive.</p>
              <button type="button" onClick={() => set({ maxPerWeek: 2 })}>Turn suggestions back on</button>
            </div>
          )}
        </section>

        <section className="verdict" id="verdict" aria-label="Decision and reasons">
          <div aria-live="polite">
            <h2 className={decision?.action ?? ''} key={decision?.action}>{decision ? VERB[decision.action] : 'Deciding'}</h2>
            <p>{decision?.reason}</p>
          </div>
          <p className="segment">Counted as: <b>{decision?.segment}</b></p>
          <details className="checks" open={wide}>
            <summary>{decision?.log.length ?? 0} checks, in the order they ran</summary>
            <ol className="log" key={id}>
              {decision?.log.map((c, i) => (
                <li key={`${c.rule}-${i}`} className={c.outcome} style={{ animationDelay: `${i * 35}ms` }}>
                  <span className="rule">{c.rule}</span>
                  <span><b>{c.label}</b> {c.detail}</span>
                  <span className="outcome">{c.outcome === 'stop' ? 'stops here' : c.outcome === 'defer' ? 'waits' : 'passes'}</span>
                </li>
              ))}
            </ol>
          </details>
        </section>

        <section className="controls" aria-label="Consent and signals">
          <h3>What {profile.name} allows</h3>
          {([['push', 'Push notifications'], ['personalise', 'Personalisation'], ['useChatTopics', 'Use chat topics (opt-in)'], ['hideOnLockScreen', 'Discreet lock screen']] as const).map(([key, label]) => (
            <label key={key} className="switch">
              <input type="checkbox" role="switch" checked={settings[key]} disabled={key === 'useChatTopics' && !settings.personalise} onChange={(e) => set({ [key]: e.target.checked })} />
              <span>{label}</span>
            </label>
          ))}
          <div className="selects">
            <label>Preferred time
              <select value={settings.preferredHour ?? ''} onChange={(e) => set({ preferredHour: e.target.value === '' ? null : Number(e.target.value) })}>
                <option value="">Not chosen</option>
                {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{h}:00</option>)}
              </select>
            </label>
            <label>Most per week (cap 2)
              <select value={Math.min(settings.maxPerWeek, 2)} onChange={(e) => set({ maxPerWeek: Number(e.target.value) })}>
                {[0, 1, 2].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <label>Quiet from
              <select value={settings.quietStart} onChange={(e) => set({ quietStart: Number(e.target.value) })}>
                {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{h}:00</option>)}
              </select>
            </label>
            <label>Quiet until
              <select value={settings.quietEnd} onChange={(e) => set({ quietEnd: Number(e.target.value) })}>
                {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{h}:00</option>)}
              </select>
            </label>
          </div>
          <div className="row">
            <button type="button" onClick={() => set({ pausedUntil: iso(ms(now) + 7 * DAY) })}>Pause everything for 7 days</button>
            <button type="button" onClick={() => set({ pausedUntil: null, resumedAt: now })}>Turn nudges back on</button>
          </div>

          <h3>Add something they just did</h3>
          <div className="row">
            <button type="button" onClick={() => addEvent({ type: 'tool', tool: 'breathing' })}>Used breathing</button>
            <button type="button" onClick={() => addEvent({ type: 'chat', topic: 'work' })}>Talked about work</button>
            <button type="button" onClick={() => addEvent({ type: 'chat', topic: 'family' })}>Talked about family</button>
            <button type="button" onClick={() => addEvent({ type: 'risk' })}>Raised a risk flag</button>
          </div>
        </section>
      </div>

      <section className="compare">
        <h2>The same moment, four approaches</h2>
        <div className="three">
          {APPROACHES.map(([key, name]) => {
            const d = result?.[key];
            return (
              <article key={key}>
                <h3>{name}</h3>
                <p className={`tag ${d?.action ?? ''}`}>{d ? VERB[d.action] : ''}{d?.action === 'postpone' && ` until ${d.scheduledFor!.slice(11)}`}</p>
                <p>{d?.nudge ? `Lock screen: "${d.nudge.lockBody}"` : 'Nothing on the lock screen.'}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="ahead">
        <h2>The next 14 days</h2>
        <fieldset>
          <legend>If {profile.name} does this with every nudge</legend>
          {(['ignored', 'opened', 'dismissed'] as const).map((r) => (
            <label key={r}>
              <input type="radio" name="reaction" checked={reaction === r} onChange={() => setReaction(r)} />
              {r === 'ignored' ? 'ignores it' : r === 'opened' ? 'opens it' : 'dismisses it'}
            </label>
          ))}
        </fieldset>
        <div className="runs">
          {APPROACHES.map(([key, name]) => (
            <div className="run" key={key}>
              <p><b>{name}</b> {ahead?.[key].length ?? 0} sent</p>
              <ul aria-hidden="true">
                {Array.from({ length: 14 }, (_, i) => {
                  const day = dayOf(iso(ms(now) + i * DAY));
                  return <li key={day} className={ahead?.[key].some((s) => dayOf(s.at) === day) ? 'on' : ''} />;
                })}
              </ul>
            </div>
          ))}
        </div>
        <details>
          <summary>Read what each one would send</summary>
          <div className="three">
            {APPROACHES.map(([key, name]) => (
              <article key={key}>
                <h3>{name}</h3>
                {ahead?.[key].length ? (
                  <ul>{ahead[key].map((s) => <li key={s.at}>{weekday(s.at).slice(0, 3)} {s.at.slice(8, 10)}, {s.at.slice(11)}: {s.nudge.inApp}</li>)}</ul>
                ) : <p>Nothing.</p>}
              </article>
            ))}
          </div>
        </details>
      </section>

      <section className="histories">
        <div>
          <h2>Synthetic conversations</h2>
          <p className="hint">The nudge engine reads topic tags and the risk flag. It never reads the words.</p>
          {chats.length === 0 && <p>None yet.</p>}
          <ul tabIndex={0} aria-label="Synthetic conversations">
            {chats.map((c, i) => (
              <li key={`${c.at}-${i}`}>
                <small>{relative(c.at, now)}</small>
                <p>{c.text}</p>
                {c.topics.map((t) => <span className="chip" key={t}>{t.replace('_', ' ')}</span>)}
                {c.riskFlag && <span className="chip risk">risk flag</span>}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>Engagement and nudge history</h2>
          <p className="hint">App use in the last 14 days, and every nudge on record.</p>
          <ul tabIndex={0} aria-label="Engagement and nudge history">
            {sentBefore.map((h, i) => (
              <li key={`${h.at}-${i}`}><small>{relative(h.at, now)}</small><p>Nudge ({h.category.replaceAll('_', ' ')}): {h.reaction?.replace('_', ' ') ?? 'no reaction yet'}</p></li>
            ))}
            {activity.filter((a) => uses.includes(a.at)).sort((a, b) => ms(b.at) - ms(a.at)).map((a, i) => (
              <li key={`${a.at}-${i}`}><small>{relative(a.at, now)}</small><p>{a.tool ? `Used ${a.tool.replace('_', ' ')}` : 'Opened the app'}</p></li>
            ))}
          </ul>
        </div>
      </section>

      {decision && (
        <button type="button" className="peek" onClick={() => document.getElementById('verdict')?.scrollIntoView()}>
          <span>{profile.name}: <b className={decision.action}>{VERB[decision.action]}</b>{until}</span>
          <span>See why</span>
        </button>
      )}
    </>
  );
}
