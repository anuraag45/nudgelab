import type { Delivered, Settings } from '../engine/types.ts';

export interface SimEvent { type: 'open' | 'tool' | 'chat' | 'risk'; at: string; tool?: string; topic?: string }
export interface Changes { settings: Partial<Settings>; events: SimEvent[]; history: Delivered[] }
export type Compared<T> = { context: T; capped: T; engagement: T; generic: T };

export async function call<T>(path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const res = await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal } : { signal });
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) throw new Error(data?.error ?? `The server answered ${res.status}.`);
  return data as T;
}
