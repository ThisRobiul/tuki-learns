import { readdir, readFile, writeFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { parseAudioManifest } from '../src/core/audioAssets.ts';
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
// The seven short animal calls are core learning assets; the larger narration pack is optional.
const core = all.filter((f) => !/\.(mp3|bin)$/.test(f) || f.startsWith('sounds/'));
const runtime = await readFile(new URL('./service-worker-runtime.js', import.meta.url), 'utf8');
const rawManifest = JSON.parse(await readFile(path.join(root, 'audio/manifest.json'), 'utf8'));
const manifest = parseAudioManifest(rawManifest);
if (Object.keys(rawManifest).length !== Object.keys(manifest).length)
  throw new Error('Invalid narration manifest entry');
const audioFiles = [
  ...new Set(
    Object.values(manifest).map((asset) => (typeof asset === 'string' ? asset : asset.file)),
  ),
].sort();
const audioHash = createHash('sha256');
for (const file of audioFiles) {
  audioHash.update(file);
  const bytes = await readFile(path.join(root, 'audio', file));
  for (const asset of Object.values(manifest)) {
    if (
      typeof asset !== 'string' &&
      asset.file === file &&
      asset.offset + asset.length > bytes.length
    )
      throw new Error('Truncated narration bundle');
  }
  audioHash.update(bytes);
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
    narrationClips: Object.keys(manifest).length,
    narrationFiles: audioFiles.length,
    animalCalls: all.filter((f) => f.startsWith('sounds/') && f.endsWith('.mp3')).length,
    totalBytes: sizes.reduce((a, b) => a + b, 0),
  }),
);
