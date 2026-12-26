import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { decide } from '../src/engine/decide.ts';
import { capped, engagement, generic } from '../src/engine/baselines.ts';
import { simulate } from '../src/engine/simulate.ts';
import { PROFILES } from '../src/data/profiles.ts';
import { report } from '../eval/report.ts';
import { BadRequest, parse } from './validate.ts';

let cachedEvaluation: string | undefined;
/** Computed once. It takes a few seconds, so the server warms it before listening. */
export const evaluationJson = (): string => (cachedEvaluation ??= JSON.stringify(report()));

const MAX_BODY = 20_000;
const DAYS_AHEAD = 14;
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png',
};
const HEADERS = {
  'Content-Security-Policy': "default-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Strict-Transport-Security': 'max-age=31536000',
};

/** Static files are read once. Request paths are map keys and never touch the filesystem. */
function loadStatic(root: string): Map<string, { body: Buffer; type: string }> {
  const files = new Map<string, { body: Buffer; type: string }>();
  if (!existsSync(root)) return files;
  for (const name of readdirSync(root, { recursive: true, encoding: 'utf8' })) {
    const full = join(root, name);
    if (!statSync(full).isFile()) continue;
    files.set('/' + relative(root, full).split(sep).join('/'), { body: readFileSync(full), type: TYPES[extname(full)] ?? 'application/octet-stream' });
  }
  return files;
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > MAX_BODY) throw Object.assign(new Error('Request body is too large.'), { status: 413 });
    chunks.push(chunk as Buffer);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new BadRequest('Body is not valid JSON.');
  }
}

export function createApp({ limit = 600, trustProxy = false, dist = fileURLToPath(new URL('../dist', import.meta.url)) } = {}) {
  const files = loadStatic(dist);
  const hits = new Map<string, number>();
  const reset = setInterval(() => hits.clear(), 60_000);
  reset.unref();

  const send = (res: ServerResponse, status: number, body: string | Buffer, type = 'application/json; charset=utf-8', extra: Record<string, string> = {}) => {
    res.writeHead(status, { ...HEADERS, 'Content-Type': type, 'Cache-Control': 'no-store', ...extra });
    res.end(body);
  };
  const json = (res: ServerResponse, status: number, value: unknown) => send(res, status, JSON.stringify(value));

  const routes: Record<string, { method: 'GET' | 'POST'; run: (body: unknown) => unknown }> = {
    '/api/health': { method: 'GET', run: () => ({ ok: true }) },
    '/api/profiles': { method: 'GET', run: () => PROFILES },
    '/api/decide': {
      method: 'POST',
      run: (body) => {
        const { profile, fresh, now } = parse(body);
        return { context: decide(profile, now), capped: capped(fresh, now), engagement: engagement(fresh, now), generic: generic(fresh, now) };
      },
    },
    '/api/simulate': {
      method: 'POST',
      run: (body) => {
        const { profile, fresh, now, raw } = parse(body, ['reaction']);
        const reaction = raw.reaction === 'opened' || raw.reaction === 'dismissed' ? raw.reaction : 'ignored';
        return {
          context: simulate(decide, profile, now, DAYS_AHEAD * 24, reaction),
          capped: simulate(capped, fresh, now, DAYS_AHEAD * 24, reaction),
          engagement: simulate(engagement, fresh, now, DAYS_AHEAD * 24, reaction),
          generic: simulate(generic, fresh, now, DAYS_AHEAD * 24, reaction),
        };
      },
    },
  };

  const server = createServer(async (req, res) => {
    try {
      const path = (req.url ?? '/').split('?')[0]!;
      if (path.startsWith('/api/')) {
        const forwarded = trustProxy ? String(req.headers['x-forwarded-for'] ?? '').split(',').at(-1)!.trim() : '';
        const client = forwarded || req.socket.remoteAddress || 'unknown';
        const count = (hits.get(client) ?? 0) + 1;
        hits.set(client, count);
        if (count > limit) return send(res, 429, JSON.stringify({ error: 'Too many requests. Try again in a minute.' }), undefined, { 'Retry-After': '60' });

        if (path === '/api/eval' && req.method === 'GET') return send(res, 200, evaluationJson());
        const route = Object.hasOwn(routes, path) ? routes[path]! : undefined;
        if (!route) return json(res, 404, { error: 'Not found.' });
        if (req.method !== route.method) return json(res, 405, { error: 'Method not allowed.' });
        if (route.method === 'POST' && !String(req.headers['content-type']).startsWith('application/json')) {
          return json(res, 415, { error: 'Send application/json.' });
        }
        return json(res, 200, route.run(route.method === 'POST' ? await readJson(req) : undefined));
      }

      if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { error: 'Method not allowed.' });
      const file = files.get(path === '/' ? '/index.html' : path);
      if (!file) return send(res, 404, 'Not found', 'text/plain; charset=utf-8');
      const cache: Record<string, string> = path.startsWith('/assets/') ? { 'Cache-Control': 'public, max-age=31536000, immutable' } : {};
      return send(res, 200, file.body, file.type, cache);
    } catch (error) {
      const status = error instanceof BadRequest ? 400 : ((error as { status?: number }).status ?? 500);
      if (status === 500) console.error(error);
      if (!res.headersSent) json(res, status, { error: status === 500 ? 'Something went wrong.' : (error as Error).message });
    }
  });

  server.headersTimeout = 10_000;
  server.requestTimeout = 15_000;
  server.on('close', () => clearInterval(reset));
  return server;
}
