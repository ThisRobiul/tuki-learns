import { readdir, readFile, writeFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
const root = path.resolve('dist');
async function files(dir) {
  let all = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) all.push(...(await files(full)));
    else all.push(path.relative(root, full).replaceAll('\\', '/'));
  }
  return all;
}
const all = (await files(root)).filter((f) => !['sw.js', '404.html', 'offline.html'].includes(f));
const core = all.filter((f) => !f.endsWith('.mp3'));
const runtime = await readFile(new URL('./service-worker-runtime.js', import.meta.url), 'utf8');
const manifest = JSON.parse(await readFile(path.join(root, 'audio/manifest.json'), 'utf8'));
const audioFiles = [...new Set(Object.values(manifest))].sort();
const audioHash = createHash('sha256');
for (const file of audioFiles) {
  if (!/^[a-zA-Z0-9_-]+\.mp3$/.test(file)) throw new Error('Unsafe audio path');
  audioHash.update(file);
  audioHash.update(await readFile(path.join(root, 'audio', file)));
}
const audioVersion = audioHash.digest('hex').slice(0, 12);
const hash = createHash('sha256').update(runtime).update(audioVersion);
for (const file of core.sort()) {
  hash.update(file);
  hash.update(await readFile(path.join(root, file)));
}
const version = hash.digest('hex').slice(0, 12);
const config = { version, audioVersion, assets: core, audioFiles };
const sw = `/* Tuki generated offline worker. */\nconst CONFIG=${JSON.stringify(config)};\n${runtime}`;
await writeFile(path.join(root, 'sw.js'), sw);
await writeFile(path.join(root, '404.html'), await readFile(path.join(root, 'index.html')));
await writeFile(path.join(root, 'offline.html'), await readFile(path.join(root, 'index.html')));
await writeFile(path.join(root, '.nojekyll'), '');
const sizes = await Promise.all(all.map(async (f) => (await stat(path.join(root, f))).size));
console.log(
  JSON.stringify({
    offlineVersion: version,
    audioVersion,
    precacheAssets: core.length,
    audioClips: all.filter((f) => f.endsWith('.mp3')).length,
    totalBytes: sizes.reduce((a, b) => a + b, 0),
  }),
);
