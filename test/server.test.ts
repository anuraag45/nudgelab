import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { request } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createApp } from '../server/app.ts';
import { at } from '../src/engine/time.ts';

const server = createApp({ limit: 1000 }).listen(0);
const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
after(() => server.close());

const post = (body: unknown, path = '/api/decide', type = 'application/json') =>
  fetch(url + path, { method: 'POST', headers: { 'Content-Type': type }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const valid = { profileId: 'sana', now: at(0, 9) };

test('decides for a known profile with security headers', async () => {
  const res = await post(valid);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-security-policy')!, /default-src 'self'/);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  const { context, engagement, generic } = await res.json();
  assert.equal(context.action, 'postpone');
  assert.ok(context.log.length > 3);
  assert.ok(engagement.action && generic.action);
});

test('settings, events and reactions change the decision', async () => {
  const paused = await (await post({ ...valid, settings: { pausedUntil: at(7, 0) } })).json();
  assert.equal(paused.context.action, 'suppress');
  const flagged = await (await post({ ...valid, events: [{ type: 'risk', at: at(0, 8) }] })).json();
  assert.equal(flagged.context.log.at(-1).rule, 'P3');
  const after_ = await (await post({ ...valid, history: [{ at: at(0, 8), templateId: 'routine_b', category: 'routine', reaction: 'dismissed' }] })).json();
  assert.equal(after_.context.action, 'suppress');
});

test('simulation and evaluation endpoints answer', async () => {
  const sim = await (await post({ ...valid, reaction: 'ignored' }, '/api/simulate')).json();
  assert.ok(sim.context.length > 0 && sim.generic.length > sim.context.length && sim.capped.length > 0);
  const evaluation = await (await fetch(`${url}/api/eval`)).json();
  assert.ok(evaluation.scenarios.length >= 50);
  assert.equal(evaluation.approaches.length, 5);
});

test('rejects bad input without leaking internals', async () => {
  const bad: unknown[] = [
    'not json', [], null, { profileId: 'nobody', now: at(0, 9) }, { ...valid, now: '2026-02-30T10:00' }, { ...valid, now: 5 },
    { ...valid, extra: 1 }, { ...valid, settings: { push: 'yes' } }, { ...valid, settings: { __proto__x: 1 } },
    '{"profileId":"sana","now":"2026-11-02T09:00","settings":{"__proto__":{"push":false}}}',
    { ...valid, events: Array(51).fill({ type: 'open', at: at(0, 1) }) },
    { ...valid, events: [{ type: 'chat', at: at(0, 1), topic: '<script>' }] },
    { ...valid, history: [{ at: at(0, 1), templateId: '../etc', category: 'routine', reaction: null }] },
  ];
  for (const body of bad) {
    const res = await post(body);
    assert.equal(res.status, 400, JSON.stringify(body));
    const { error } = await res.json();
    assert.doesNotMatch(error, /at |node:|\\|\//);
  }
  assert.equal((await post(valid, '/api/decide', 'text/plain')).status, 415);
  assert.equal((await post('x'.repeat(30_000))).status, 413);
  assert.equal((await fetch(`${url}/api/decide`)).status, 405);
  assert.equal((await fetch(`${url}/api/constructor`)).status, 404);
});

test('path traversal cannot reach files outside the build', async () => {
  for (const path of ['/../package.json', '/..%2f..%2fpackage.json', '/assets/../../server/app.ts', '/%2e%2e/package.json']) {
    const status = await new Promise<number>((resolve, reject) => {
      request({ host: '127.0.0.1', port: (server.address() as AddressInfo).port, path }, (res) => { res.resume(); resolve(res.statusCode!); }).on('error', reject).end();
    });
    assert.equal(status, 404, path);
  }
});

test('rate limit answers 429', async () => {
  const small = createApp({ limit: 2 }).listen(0);
  const base = `http://127.0.0.1:${(small.address() as AddressInfo).port}/api/health`;
  const codes = [];
  for (let i = 0; i < 3; i++) codes.push((await fetch(base)).status);
  small.close();
  assert.deepEqual(codes, [200, 200, 429]);
});
