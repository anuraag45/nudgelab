export const HOUR = 3_600_000;
export const DAY = 24 * HOUR;

/** Local time is computed as if it were UTC, so results never depend on the machine's zone. */
const parsed = new Map<string, number>(); // the engine parses the same few hundred strings thousands of times
export const ms = (t: string): number => {
  let n = parsed.get(t);
  if (n === undefined) {
    if (parsed.size >= 10_000) parsed.clear();
    parsed.set(t, (n = Date.parse(`${t}:00Z`)));
  }
  return n;
};
export const iso = (n: number): string => new Date(n).toISOString().slice(0, 16);
export const hourOf = (t: string): number => Number(t.slice(11, 13));
export const dayOf = (t: string): string => t.slice(0, 10);

/** Monday of a fixed reference week; scenarios and demo profiles are relative to it. */
const ANCHOR = ms('2026-11-02T00:00');
export const at = (day: number, hour: number, minute = 0): string => iso(ANCHOR + day * DAY + hour * HOUR + minute * 60_000);

export const isQuiet = (hour: number, start: number, end: number): boolean =>
  start === end ? false : start < end ? hour >= start && hour < end : hour >= start || hour < end;
