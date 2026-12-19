import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

/** Loads public/sw.js in a sandbox with a fake `self` and returns the registered handlers. */
function loadSw() {
  const handlers: Record<string, (e: unknown) => void> = {};
  const store = new Map<string, Response>();
  const cache = {
    addAll: async () => {}, put: async (req: Request, res: Response) => { store.set(req.url, res); },
    match: async (req: Request | string) => store.get(typeof req === 'string' ? new URL(req, 'https://game.test/New/').href : req.url),
  };
  const self = {
    location: { origin: 'https://game.test' },
    addEventListener: (k: string, fn: (e: unknown) => void) => { handlers[k] = fn; },
    skipWaiting: () => {}, clients: { claim: () => {} },
  };
  const caches = { open: async () => cache, keys: async () => [], match: cache.match, delete: async () => true };
  const fetches: string[] = [];
  const ctx = vm.createContext({ self, caches, URL, Request, Response, fetch: async (r: Request) => { fetches.push(r.url); return new Response('ok', { status: 200 }); } });
  vm.runInContext(readFileSync('public/sw.js', 'utf8'), ctx);
  return { handlers, fetches, store };
}

function fetchEvent(url: string, mode: RequestMode = 'cors') {
  let handled: Promise<Response> | null = null;
  const e = { request: new Request(url, { mode: mode === 'navigate' ? undefined : mode }), respondWith: (p: Promise<Response>) => { handled = p; } };
  if (mode === 'navigate') Object.defineProperty(e.request, 'mode', { value: 'navigate' });
  return { e, handled: () => handled };
}

describe('service worker scope', () => {
  it('ignores cross-origin and API requests, serves hashed assets cache-first, shell network-first', async () => {
    const { handlers, fetches, store } = loadSw();
    const api = fetchEvent('https://game.test/v1/events');
    handlers.fetch(api.e);
    expect(api.handled()).toBeNull();
    const ads = fetchEvent('https://pagead2.googlesyndication.com/x.js');
    handlers.fetch(ads.e);
    expect(ads.handled()).toBeNull();
    const asset = fetchEvent('https://game.test/New/assets/index-abc.js');
    handlers.fetch(asset.e);
    expect(await asset.handled()!.then((r) => r.status)).toBe(200);
    expect(fetches).toContain('https://game.test/New/assets/index-abc.js');
    store.set('https://game.test/New/assets/index-abc.js', new Response('cached'));
    const again = fetchEvent('https://game.test/New/assets/index-abc.js');
    handlers.fetch(again.e);
    expect(await again.handled()!.then((r) => r.text())).toBe('cached'); // cache-first: no second network hit
    expect(fetches.filter((u) => u.endsWith('index-abc.js'))).toHaveLength(1);
    const shell = fetchEvent('https://game.test/New/', 'navigate');
    handlers.fetch(shell.e);
    expect(await shell.handled()!.then((r) => r.status)).toBe(200);
    expect(fetches).toContain('https://game.test/New/');
  });
});
