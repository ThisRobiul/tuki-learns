import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, readdir, rm, symlink } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { packAudio, validatePackedEntry, readPackedSlice } from '../pack-audio.mjs';

async function fixture(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'tuki-pack-test-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const audio = path.join(root, 'source');
  await mkdir(audio);
  return {
    root,
    audio,
    manifest: path.join(root, 'source-manifest.json'),
    output: path.join(root, 'packed'),
  };
}

test('round-trips every byte, retains duplicate key references, and deduplicates identical files', async (t) => {
  const f = await fixture(t);
  const a = Buffer.from([0x49, 0x44, 0x33, 0, 1, 2, 255]);
  const b = Buffer.from([0xff, 0xfb, 0, 7, 11, 33, 44, 55, 66]);
  await Promise.all([
    writeFile(path.join(f.audio, 'a.mp3'), a),
    writeFile(path.join(f.audio, 'copy.mp3'), a),
    writeFile(path.join(f.audio, 'b.mp3'), b),
  ]);
  const source = { 'bn:গরু': 'a.mp3', 'bn:গরু।': 'a.mp3', 'en:Cow': 'copy.mp3', 'en:Bird': 'b.mp3' };
  await writeFile(f.manifest, JSON.stringify(source));
  const report = await packAudio({
    manifestPath: f.manifest,
    audioDirectory: f.audio,
    outputDirectory: f.output,
    packBytes: 10,
  });
  assert.equal(report.phraseKeys, 4);
  assert.equal(report.inputFiles, 3);
  assert.equal(report.uniqueAudioFiles, 2);
  assert.equal(report.bundleCount, 2);
  assert.equal(report.packedBytes, a.length + b.length);
  assert.equal(report.byteExact, true);
  const packed = JSON.parse(await readFile(path.join(f.output, 'manifest.json'), 'utf8'));
  assert.deepEqual(Object.keys(packed), Object.keys(source));
  assert.deepEqual(packed['bn:গরু'], packed['en:Cow']);
  for (const [key, name] of Object.entries(source)) {
    const bytes = await readFile(path.join(f.output, packed[key].file));
    assert.deepEqual(readPackedSlice(packed[key], bytes), await readFile(path.join(f.audio, name)));
  }
  const again = path.join(f.root, 'packed-again');
  await packAudio({
    manifestPath: f.manifest,
    audioDirectory: f.audio,
    outputDirectory: again,
    packBytes: 10,
  });
  assert.equal(
    await readFile(path.join(again, 'manifest.json'), 'utf8'),
    await readFile(path.join(f.output, 'manifest.json'), 'utf8'),
  );
});

test('never splits an MP3 larger than the target bundle', async (t) => {
  const f = await fixture(t);
  const large = Buffer.alloc(33, 0x81);
  await writeFile(path.join(f.audio, 'large.mp3'), large);
  await writeFile(f.manifest, JSON.stringify({ 'bn:দীর্ঘ গল্প': 'large.mp3' }));
  const result = await packAudio({
    manifestPath: f.manifest,
    audioDirectory: f.audio,
    outputDirectory: f.output,
    packBytes: 8,
  });
  assert.equal(result.bundleCount, 1);
  assert.equal(result.bundles[0].bytes, 33);
});

test('rejects traversal and source symlinks without publishing output', async (t) => {
  const f = await fixture(t);
  await writeFile(f.manifest, JSON.stringify({ 'bn:নাম': '../outside.mp3' }));
  await assert.rejects(
    packAudio({ manifestPath: f.manifest, audioDirectory: f.audio, outputDirectory: f.output }),
    /Unsafe source/,
  );
  const outside = path.join(f.root, 'outside.mp3');
  await writeFile(outside, Buffer.from('audio'));
  await symlink(outside, path.join(f.audio, 'escape.mp3'));
  await writeFile(f.manifest, JSON.stringify({ 'bn:নাম': 'escape.mp3' }));
  await assert.rejects(
    packAudio({ manifestPath: f.manifest, audioDirectory: f.audio, outputDirectory: f.output }),
    /symlink escapes/,
  );
  assert.ok(!(await readdir(f.root)).includes('packed'));
});

test('rejects malformed, empty, and missing sources', async (t) => {
  const f = await fixture(t);
  await writeFile(f.manifest, '[]');
  await assert.rejects(
    packAudio({ manifestPath: f.manifest, audioDirectory: f.audio, outputDirectory: f.output }),
    /flat object/,
  );
  await writeFile(f.manifest, JSON.stringify({ 'bn:নাম': 'missing.mp3' }));
  await assert.rejects(
    packAudio({ manifestPath: f.manifest, audioDirectory: f.audio, outputDirectory: f.output }),
    /ENOENT/,
  );
  await writeFile(path.join(f.audio, 'empty.mp3'), '');
  await writeFile(f.manifest, JSON.stringify({ 'bn:নাম': 'empty.mp3' }));
  await assert.rejects(
    packAudio({ manifestPath: f.manifest, audioDirectory: f.audio, outputDirectory: f.output }),
    /Empty source/,
  );
});

test('rejects negative, fractional, zero, overflowing and out-of-bounds slices', () => {
  const valid = { file: 'pack-0123456789abcdef01.bin', offset: 0, length: 3 };
  assert.equal(validatePackedEntry(valid, 3), valid);
  for (const change of [
    { offset: -1 },
    { offset: 0.5 },
    { length: 0 },
    { length: -1 },
    { offset: Number.MAX_SAFE_INTEGER, length: 3 },
    { offset: 1, length: 3 },
    { file: '../pack.bin' },
  ]) {
    assert.throws(() => readPackedSlice({ ...valid, ...change }, Buffer.alloc(3)));
  }
});

test('refuses to replace an existing directory and leaves its contents intact', async (t) => {
  const f = await fixture(t);
  await mkdir(f.output);
  await writeFile(path.join(f.output, 'keep.txt'), 'keep');
  await assert.rejects(
    packAudio({ manifestPath: f.manifest, audioDirectory: f.audio, outputDirectory: f.output }),
    /already exists/,
  );
  assert.equal(await readFile(path.join(f.output, 'keep.txt'), 'utf8'), 'keep');
});

test('rejects a clip larger than the 8 MiB runtime limit before publishing', async (t) => {
  const f = await fixture(t);
  await writeFile(path.join(f.audio, 'too-large.mp3'), Buffer.alloc(8 * 1024 * 1024 + 1));
  await writeFile(f.manifest, JSON.stringify({ 'bn:দীর্ঘ': 'too-large.mp3' }));
  await assert.rejects(
    packAudio({ manifestPath: f.manifest, audioDirectory: f.audio, outputDirectory: f.output }),
    /8 MiB runtime limit/,
  );
  assert.ok(!(await readdir(f.root)).includes('packed'));
});
