import type { Settings } from '../engine/types.ts';
import { dayOf, hourOf } from '../engine/time.ts';

const minutes = (t: string) => hourOf(t) * 60 + Number(t.slice(14, 16));
const left = (min: number) => `${(min / 1440) * 100}%`;
const pad = (n: number) => String(n).padStart(2, '0');

interface Props {
  now: string;
  settings: Settings;
  uses: string[];
  marker: { at: string; kind: 'send' | 'postpone' } | null;
  onChange: (now: string) => void;
}

/** A day as sky. Drag the sun or moon to change the time. */
export function DayStrip({ now, settings, uses, marker, onChange }: Props) {
  const { quietStart: from, quietEnd: to } = settings;
  const quiet: [number, number][] = from === to ? [] : from < to ? [[from, to]] : [[0, to], [from, 24]];
  const night = hourOf(now) < 7 || hourOf(now) >= 20;

  return (
    <div className={`sky ${night ? 'is-night' : ''}`}>
      {quiet.map(([a, b]) => (
        <div key={a} className={`quiet ${a === 0 ? 'at-start' : ''} ${b === 24 ? 'at-end' : ''}`} style={{ left: left(a * 60), width: left((b - a) * 60) }}>
          {b - a >= 4 && <span>Quiet hours</span>}
        </div>
      ))}
      {uses.map((u, i) => <i key={`${u}-${i}`} className="use" style={{ left: left(minutes(u)) }} />)}
      {marker && dayOf(marker.at) === dayOf(now) && (
        <div className={`flag ${marker.kind}`} style={{ left: left(minutes(marker.at)) }}>
          <svg viewBox="0 0 24 18" aria-hidden="true"><rect x="1" y="1" width="22" height="16" rx="3" /><path d="M2 3l10 8 10-8" /></svg>
          <span>{marker.at.slice(11)}</span>
        </div>
      )}
      <input
        type="range" min={0} max={95} step={1}
        value={Math.floor(minutes(now) / 15)}
        aria-label="Time of day"
        aria-valuetext={now.slice(11)}
        onChange={(e) => {
          const m = Number(e.target.value) * 15;
          onChange(`${dayOf(now)}T${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
        }}
      />
      <div className="ticks" aria-hidden="true">
        {[0, 6, 12, 18, 24].map((h) => <span key={h} style={{ left: left(h * 60) }}>{pad(h % 24)}:00</span>)}
      </div>
    </div>
  );
}
