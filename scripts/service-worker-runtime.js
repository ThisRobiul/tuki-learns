/* global CONFIG */
// Kept readable and exercised directly by the worker regression tests.
const scope = new URL(self.registration.scope);
const prefix = `tuki-${scope.pathname.replace(/[^a-zA-Z0-9]/g, '_')}-`;
const coreName = `${prefix}core-${CONFIG.version}`;
const audioName = `${prefix}audio-${CONFIG.audioVersion}`;
const assetUrl = (path) => new URL(path, scope).href;
const coreUrls = new Set(CONFIG.assets.map(assetUrl));
const audioUrls = new Set(CONFIG.audioFiles.map((file) => assetUrl(`audio/${file}`)));

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(coreName).then((cache) => cache.addAll([...coreUrls])));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(
            (key) =>
              (key.startsWith(`${prefix}core-`) || key.startsWith(`${prefix}audio-`)) &&
              key !== coreName &&
              key !== audioName,
          )
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

async function cachedResponse(name, request) {
  try {
    return await (await caches.open(name)).match(request);
  } catch {
    return undefined;
  }
}
async function putIfPossible(name, request, response) {
  // A full HTTP response is still usable when storage is full or unavailable.
  // Cache.put explicitly rejects partial (206) responses.
  if (response.status !== 200 || response.type === 'opaque') return;
  try {
    await (await caches.open(name)).put(request, response.clone());
  } catch {
    /* Runtime caching is optional; never break a successful network response. */
  }
}
async function rangedAudio(response, range) {
  if (!range || response.status !== 200) return response;
  const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (!match || (!match[1] && !match[2])) return response;
  const bytes = await response.arrayBuffer();
  const size = bytes.byteLength;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] ? (match[2] ? Math.min(Number(match[2]), size - 1) : size - 1) : size - 1;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= size || end < start) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  }
  const headers = new Headers(response.headers);
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  headers.set('Accept-Ranges', 'bytes');
  return new Response(bytes.slice(start, end + 1), {
    status: 206,
    statusText: 'Partial Content',
    headers,
  });
}
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const target = new URL(request.url);
  if (
    request.method !== 'GET' ||
    target.origin !== scope.origin ||
    !target.href.startsWith(scope.href)
  )
    return;
  const canonical = new URL(target);
  canonical.search = '';
  const isAudio = audioUrls.has(canonical.href);
  const isCore = coreUrls.has(canonical.href);
  const appNavigation =
    request.mode === 'navigate' &&
    [
      scope.pathname,
      `${scope.pathname}index.html`,
      `${scope.pathname}404.html`,
      `${scope.pathname}offline.html`,
    ].includes(target.pathname);
  // Do not replace unrelated static documents or downloads with the app shell.
  if (!appNavigation && !isAudio && !isCore) return;
  event.respondWith(
    (async () => {
      if (appNavigation) {
        const shell = await cachedResponse(coreName, assetUrl('index.html'));
        if (shell) return shell;
      }
      const cacheName = isAudio ? audioName : coreName;
      const cached = await cachedResponse(cacheName, canonical.href);
      if (cached) return isAudio || (isCore && target.pathname.endsWith('.mp3')) ? rangedAudio(cached, request.headers.get('range')) : cached;
      try {
        const response = await fetch(request);
        if (isAudio || isCore) await putIfPossible(cacheName, canonical.href, response);
        return response;
      } catch {
        return Response.error();
      }
    })(),
  );
});

let audioJob = null;
let progress = { done: 0, total: audioUrls.size, failed: 0, complete: true };
async function sendProgress(target) {
  const message = { type: 'AUDIO_PROGRESS', ...progress };
  if (target) {
    target.postMessage(message);
    return;
  }
  const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  clients.forEach((client) => {
    if (typeof client.url !== 'string' || client.url.startsWith(scope.href))
      client.postMessage(message);
  });
}
async function reportAudio(target) {
  if (!audioJob) {
    try {
      const cache = await caches.open(audioName);
      const keys = await cache.keys();
      progress = {
        done: keys.filter((key) => audioUrls.has(key.url)).length,
        total: audioUrls.size,
        failed: 0,
        complete: true,
      };
    } catch {
      progress = { done: 0, total: audioUrls.size, failed: 1, complete: true };
    }
  }
  await sendProgress(target);
}
async function saveAudio() {
  progress = { done: 0, total: audioUrls.size, failed: 0, complete: false };
  await sendProgress();
  try {
    const cache = await caches.open(audioName);
    const paths = [...audioUrls];
    let storageBlocked = false;
    async function worker() {
      while (paths.length) {
        const target = paths.pop();
        let saved = Boolean(await cache.match(target));
        for (let attempt = 0; !saved && !storageBlocked && attempt < 2; attempt++) {
          try {
            const response = await fetch(target);
            if (response.status !== 200) throw new Error('Full audio unavailable');
            await cache.put(target, response);
            saved = true;
          } catch (error) {
            if (error?.name === 'QuotaExceededError' || error?.name === 'SecurityError')
              storageBlocked = true;
            /* One bounded retry handles a transient fetch; final count remains honest. */
          }
        }
        if (saved) progress.done++;
        else progress.failed++;
        if ((progress.done + progress.failed) % 10 === 0) await sendProgress();
      }
    }
    await Promise.all(Array.from({ length: 3 }, worker));
  } catch {
    progress.failed = Math.max(progress.failed, progress.total - progress.done);
  }
  progress.complete = true;
  await sendProgress();
}
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  if (event.data?.type === 'AUDIO_STATUS') {
    event.waitUntil(reportAudio(event.source));
    return;
  }
  if (event.data?.type === 'CACHE_AUDIO') {
    if (!audioJob)
      audioJob = saveAudio().finally(() => {
        audioJob = null;
      });
    event.waitUntil(audioJob);
  }
});
