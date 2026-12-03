import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it, vi } from 'vitest';

const runtime = readFileSync(
  new URL('../scripts/service-worker-runtime.js', import.meta.url),
  'utf8',
);
const scope = 'https://example.test/tuki/';
function environment(
  options: {
    version?: string;
    audioVersion?: string;
    quota?: boolean;
    audioFiles?: string[];
    assets?: string[];
  } = {},
) {
  const stores = new Map<string, Map<string, Response>>();
  const handlers: Record<string, (event: any) => void> = {};
  const messages: any[] = [];
  const key = (input: string | Request) => (typeof input === 'string' ? input : input.url);
  const cacheStorage = {
    open: vi.fn(async (name: string) => {
      if (!stores.has(name)) stores.set(name, new Map());
      const store = stores.get(name)!;
      return {
        match: async (input: string | Request) => store.get(key(input))?.clone(),
        put: vi.fn(async (input: string | Request, response: Response) => {
          if (response.status === 206) throw new TypeError('Partial response');
          if (options.quota) throw new DOMException('Full', 'QuotaExceededError');
          store.set(key(input), response.clone());
        }),
        keys: async () => [...store.keys()].map((url) => new Request(url)),
        addAll: async (urls: string[]) => {
          for (const url of urls) store.set(url, new Response('core'));
        },
      };
    }),
    keys: async () => [...stores.keys()],
    delete: vi.fn(async (name: string) => stores.delete(name)),
  };
  const fetch = vi.fn(async (_input: unknown) => new Response('network audio', { status: 200 }));
  runInNewContext(runtime, {
    CONFIG: {
      version: options.version ?? 'app-2',
      audioVersion: options.audioVersion ?? 'voice-1',
      assets: options.assets ?? ['index.html', 'assets/studio.js'],
      audioFiles: options.audioFiles ?? ['voice.mp3'],
    },
    self: {
      registration: { scope },
      addEventListener: (name: string, handler: (event: any) => void) => {
        handlers[name] = handler;
      },
      clients: {
        claim: async () => {},
        matchAll: async () => [{ url: scope, postMessage: (m: unknown) => messages.push(m) }],
      },
      skipWaiting: vi.fn(),
    },
    URL,
    Headers,
    Response,
    caches: cacheStorage,
    fetch,
  });
  async function request(path: string, init: { range?: string; mode?: string } = {}) {
    let result: Promise<Response> | undefined;
    handlers.fetch({
      request: {
        url: new URL(path, scope).href,
        method: 'GET',
        mode: init.mode ?? 'cors',
        headers: new Headers(init.range ? { range: init.range } : {}),
      },
      respondWith: (p: Promise<Response>) => {
        result = p;
      },
    });
    return result;
  }
  async function event(name: string, data?: unknown) {
    let result: Promise<unknown> | undefined;
    handlers[name]({
      data,
      waitUntil: (p: Promise<unknown>) => {
        result = p;
      },
    });
    await result;
  }
  return { stores, caches: cacheStorage, fetch, messages, request, event };
}

describe('actual generated worker runtime', () => {
  it('returns a successful network response even when the cache quota is exhausted', async () => {
    const env = environment({ quota: true });
    const response = await env.request('audio/voice.mp3');
    expect(response?.status).toBe(200);
    expect(await response?.text()).toBe('network audio');
  });
  it('does not try to cache a network 206 response or turn it into a playback error', async () => {
    const env = environment();
    env.fetch.mockResolvedValue(
      new Response('part', { status: 206, headers: { 'Content-Range': 'bytes 2-5/8' } }),
    );
    const response = await env.request('audio/voice.mp3', { range: 'bytes=2-5' });
    expect(response?.status).toBe(206);
    expect(await response?.text()).toBe('part');
    expect([...env.stores.values()].every((s) => s.size === 0)).toBe(true);
  });
  it.each([
    ['bytes=2-5', 'cdef', 'bytes 2-5/8'],
    ['bytes=5-', 'fgh', 'bytes 5-7/8'],
    ['bytes=-3', 'fgh', 'bytes 5-7/8'],
  ])('serves a cached audio range %s without fetching', async (range, body, header) => {
    const env = environment();
    const cache = await env.caches.open('tuki-_tuki_-audio-voice-1');
    await cache.put(scope + 'audio/voice.mp3', new Response('abcdefgh'));
    const response = await env.request('audio/voice.mp3', { range });
    expect(response?.status).toBe(206);
    expect(response?.headers.get('content-range')).toBe(header);
    expect(await response?.text()).toBe(body);
    expect(env.fetch).not.toHaveBeenCalled();
  });
  it('returns a 416 for a range beyond cached audio length', async () => {
    const env = environment();
    await (
      await env.caches.open('tuki-_tuki_-audio-voice-1')
    ).put(scope + 'audio/voice.mp3', new Response('short'));
    expect((await env.request('audio/voice.mp3', { range: 'bytes=99-' }))?.status).toBe(416);
  });
  it('serves byte ranges for a core-cached animal call while offline', async () => {
    const env = environment({ assets: ['index.html', 'sounds/cow.mp3'] });
    await (
      await env.caches.open('tuki-_tuki_-core-app-2')
    ).put(scope + 'sounds/cow.mp3', new Response('abcdefgh'));
    env.fetch.mockRejectedValue(new TypeError('Offline'));
    const response = await env.request('sounds/cow.mp3', { range: 'bytes=2-5' });
    expect(response?.status).toBe(206);
    expect(await response?.text()).toBe('cdef');
    expect(env.fetch).not.toHaveBeenCalled();
  });
  it('serves the cached shell and a lazy chunk while the origin is unavailable', async () => {
    const env = environment();
    await env.event('install');
    env.fetch.mockRejectedValue(new TypeError('Origin unavailable'));
    expect(await (await env.request('./', { mode: 'navigate' }))?.text()).toBe('core');
    expect(await (await env.request('assets/studio.js'))?.text()).toBe('core');
    expect(env.fetch).not.toHaveBeenCalled();
  });
  it('does not serve the app HTML for unrelated documents or out-of-scope requests', async () => {
    const env = environment();
    expect(await env.request('review.html', { mode: 'navigate' })).toBeUndefined();
    expect(await env.request('../another-app/', { mode: 'navigate' })).toBeUndefined();
  });
  it('preserves the unchanged audio cache during an app update and removes old core/audio versions', async () => {
    const env = environment();
    for (const name of [
      'tuki-_tuki_-core-old',
      'tuki-_tuki_-audio-old',
      'tuki-_tuki_-audio-voice-1',
      'another-app-cache',
    ])
      await env.caches.open(name);
    await env.event('activate');
    expect([...env.stores.keys()].sort()).toEqual([
      'another-app-cache',
      'tuki-_tuki_-audio-voice-1',
    ]);
  });
  it('retries a temporary audio failure once and reports actual completion', async () => {
    const env = environment();
    env.fetch.mockRejectedValueOnce(new TypeError('Temporary failure'));
    await env.event('message', { type: 'CACHE_AUDIO' });
    expect(env.fetch).toHaveBeenCalledTimes(2);
    expect(env.messages.at(-1)).toMatchObject({ done: 1, total: 1, failed: 0, complete: true });
  });
  it('stops downloading unsavable clips after storage quota failure', async () => {
    const env = environment({
      quota: true,
      audioFiles: Array.from({ length: 8 }, (_, i) => `voice-${i}.mp3`),
    });
    await env.event('message', { type: 'CACHE_AUDIO' });
    expect(env.fetch.mock.calls.length).toBeLessThanOrEqual(3);
    expect(env.messages.at(-1)).toMatchObject({ done: 0, total: 8, failed: 8, complete: true });
  });
  it('reports persistent failures and restores the saved count when a page asks for status', async () => {
    const env = environment();
    env.fetch.mockRejectedValue(new TypeError('Offline'));
    await env.event('message', { type: 'CACHE_AUDIO' });
    expect(env.messages.at(-1)).toMatchObject({ done: 0, total: 1, failed: 1, complete: true });
    await (
      await env.caches.open('tuki-_tuki_-audio-voice-1')
    ).put(scope + 'audio/voice.mp3', new Response('saved'));
    await env.event('message', { type: 'AUDIO_STATUS' });
    expect(env.messages.at(-1)).toMatchObject({ done: 1, total: 1, failed: 0, complete: true });
  });
});
