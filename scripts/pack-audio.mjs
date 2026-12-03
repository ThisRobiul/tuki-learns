#!/usr/bin/env node
/**
 * Losslessly bundle already-verified MP3 files for static deployment.
 *
 * node scripts/pack-audio.mjs --manifest /path/manifest.json \
 *   --audio-dir /path/mp3s --output /path/new-packed-audio
 *
 * The output directory must not exist. Nothing is published until every packed
 * slice has been compared byte-for-byte with its source. This is a storage
 * transformation; it neither encodes audio nor approves a voice's quality.
 */
import { createHash } from 'node:crypto';
import {
  access,
  mkdir,
  mkdtemp,
  readFile,
  realpath,
  rename,
  rm,
  writeFile,
} from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const DEFAULT_PACK_BYTES = 1024 * 1024;
export const MAX_PACK_BYTES = 8 * 1024 * 1024;
export const SOURCE_FILE = /^[a-zA-Z0-9][a-zA-Z0-9_-]*\.mp3$/;
export const PACK_FILE = /^pack-[a-f0-9]{18}\.bin$/;
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');

export function validatePackedEntry(entry, packLength) {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry))
    throw new Error('Invalid packed audio entry');
  if (typeof entry.file !== 'string' || !PACK_FILE.test(entry.file))
    throw new Error('Unsafe packed audio filename');
  if (!Number.isSafeInteger(entry.offset) || entry.offset < 0)
    throw new Error('Invalid packed audio offset');
  if (!Number.isSafeInteger(entry.length) || entry.length <= 0)
    throw new Error('Invalid packed audio length');
  const end = entry.offset + entry.length;
  if (!Number.isSafeInteger(end)) throw new Error('Packed audio range overflow');
  if (end > MAX_PACK_BYTES) throw new Error('Packed audio range exceeds 8 MiB runtime limit');
  if (packLength !== undefined && (!Number.isSafeInteger(packLength) || packLength < end))
    throw new Error('Packed audio range exceeds bundle');
  return entry;
}

export function readPackedSlice(entry, bytes) {
  validatePackedEntry(entry, bytes.length);
  return bytes.subarray(entry.offset, entry.offset + entry.length);
}

function validateFlatManifest(manifest) {
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest))
    throw new Error('Source manifest must be a flat object');
  const entries = Object.entries(manifest);
  if (!entries.length) throw new Error('Source manifest is empty');
  for (const [key, file] of entries) {
    if (!/^(bn|en):\S/.test(key)) throw new Error(`Invalid audio key: ${key}`);
    if (typeof file !== 'string' || !SOURCE_FILE.test(file))
      throw new Error(`Unsafe source filename for ${key}`);
  }
  return entries;
}

async function absent(destination) {
  try {
    await access(destination);
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }
  throw new Error('Output directory already exists; choose a new staging destination');
}

/** Pack a legacy flat manifest into a new, atomically published directory. */
export async function packAudio({
  manifestPath,
  audioDirectory,
  outputDirectory,
  packBytes = DEFAULT_PACK_BYTES,
}) {
  if (!Number.isSafeInteger(packBytes) || packBytes < 1 || packBytes > MAX_PACK_BYTES)
    throw new Error('packBytes must be an integer between 1 and 8388608');
  const sourceDirectory = await realpath(path.resolve(audioDirectory));
  const destination = path.resolve(outputDirectory);
  if (destination === sourceDirectory)
    throw new Error('Output must differ from the source audio directory');
  await absent(destination);
  const sourceManifestBytes = await readFile(manifestPath);
  const entries = validateFlatManifest(JSON.parse(sourceManifestBytes.toString('utf8')));
  const fileNames = [...new Set(entries.map(([, file]) => file))].sort();
  const originals = new Map();
  const uniqueByHash = new Map();
  const unique = [];
  for (const file of fileNames) {
    const resolved = await realpath(path.join(sourceDirectory, file));
    if (path.dirname(resolved) !== sourceDirectory)
      throw new Error(`Source symlink escapes audio directory: ${file}`);
    const bytes = await readFile(resolved);
    if (!bytes.length) throw new Error(`Empty source MP3: ${file}`);
    if (bytes.length > MAX_PACK_BYTES)
      throw new Error(`Source MP3 exceeds 8 MiB runtime limit: ${file}`);
    const hash = digest(bytes);
    let record = uniqueByHash.get(hash);
    if (record && !record.bytes.equals(bytes)) throw new Error('SHA-256 collision in source files');
    if (!record) {
      record = { hash, bytes, sourceFile: file };
      uniqueByHash.set(hash, record);
      unique.push(record);
    }
    originals.set(file, record);
  }

  const bundles = [];
  const slices = new Map();
  let batch = [];
  let batchBytes = 0;
  const flush = () => {
    if (!batch.length) return;
    const bytes = Buffer.concat(
      batch.map((record) => record.bytes),
      batchBytes,
    );
    const hash = digest(bytes);
    const file = `pack-${hash.slice(0, 18)}.bin`;
    let offset = 0;
    for (const record of batch) {
      slices.set(record.hash, { file, offset, length: record.bytes.length });
      offset += record.bytes.length;
    }
    bundles.push({ file, hash, bytes, clips: batch.length });
    batch = [];
    batchBytes = 0;
  };
  for (const record of unique) {
    if (batchBytes && batchBytes + record.bytes.length > packBytes) flush();
    batch.push(record);
    batchBytes += record.bytes.length;
    // A large MP3 occupies its own larger bundle. An individual MP3 is never split.
    if (batchBytes >= packBytes) flush();
  }
  flush();
  const packedManifest = Object.fromEntries(
    entries.map(([key, file]) => [key, { ...slices.get(originals.get(file).hash) }]),
  );
  const bundleByName = new Map();
  for (const bundle of bundles) {
    const previous = bundleByName.get(bundle.file);
    if (previous && !previous.bytes.equals(bundle.bytes))
      throw new Error('Bundle filename hash collision');
    bundleByName.set(bundle.file, bundle);
  }
  if (Object.keys(packedManifest).length !== entries.length)
    throw new Error('Catalogue coverage changed');
  for (const [key, sourceFile] of entries) {
    const entry = packedManifest[key];
    const packed = bundleByName.get(entry.file);
    if (!packed || !readPackedSlice(entry, packed.bytes).equals(originals.get(sourceFile).bytes))
      throw new Error(`Packed bytes differ from original: ${key}`);
  }

  await mkdir(path.dirname(destination), { recursive: true });
  const staging = await mkdtemp(
    path.join(path.dirname(destination), `.${path.basename(destination)}-staging-`),
  );
  let published = false;
  try {
    for (const bundle of bundleByName.values()) {
      const file = path.join(staging, bundle.file);
      await writeFile(file, bundle.bytes, { flag: 'wx' });
      // Verify the bytes that actually reached disk, not only in-memory buffers.
      const stored = await readFile(file);
      if (digest(stored) !== bundle.hash)
        throw new Error(`Written bundle hash mismatch: ${bundle.file}`);
      for (const [key, sourceFile] of entries) {
        const entry = packedManifest[key];
        if (
          entry.file === bundle.file &&
          !readPackedSlice(entry, stored).equals(originals.get(sourceFile).bytes)
        )
          throw new Error(`Written packed slice mismatch: ${key}`);
      }
    }
    const report = {
      format: 'tuki-packed-mp3-v1',
      targetPackBytes: packBytes,
      sourceManifestSha256: digest(sourceManifestBytes),
      manifestSha256: digest(Buffer.from(`${JSON.stringify(packedManifest, null, 2)}\n`)),
      phraseKeys: entries.length,
      inputFiles: fileNames.length,
      uniqueAudioFiles: unique.length,
      bundleCount: bundleByName.size,
      inputBytes: [...originals.values()].reduce((sum, record) => sum + record.bytes.length, 0),
      packedBytes: [...bundleByName.values()].reduce((sum, bundle) => sum + bundle.bytes.length, 0),
      verifiedPhraseKeys: entries.length,
      byteExact: true,
      audioEncodingChanged: false,
      voiceQualityApproved: false,
      bundles: [...bundleByName.values()].map(({ file, hash, bytes, clips }) => ({
        file,
        sha256: hash,
        bytes: bytes.length,
        clips,
      })),
    };
    await writeFile(
      path.join(staging, 'manifest.json'),
      `${JSON.stringify(packedManifest, null, 2)}\n`,
      { flag: 'wx' },
    );
    await writeFile(path.join(staging, 'pack-info.json'), `${JSON.stringify(report, null, 2)}\n`, {
      flag: 'wx',
    });
    await absent(destination);
    await rename(staging, destination);
    published = true;
    return report;
  } finally {
    if (!published) await rm(staging, { recursive: true, force: true });
  }
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv.includes('--help')) {
    console.log(
      'Usage: node scripts/pack-audio.mjs --manifest manifest.json --audio-dir /path/audio --output /path/new-packed-audio [--pack-size 1048576]',
    );
    return;
  }
  const args = {};
  for (let i = 0; i < argv.length; i += 2) {
    if (!['--manifest', '--audio-dir', '--output', '--pack-size'].includes(argv[i]) || !argv[i + 1])
      throw new Error(`Unknown or incomplete option: ${argv[i]}`);
    args[argv[i]] = argv[i + 1];
  }
  if (!args['--manifest'] || !args['--audio-dir'] || !args['--output'])
    throw new Error('Required: --manifest, --audio-dir, --output. Use --help.');
  const report = await packAudio({
    manifestPath: args['--manifest'],
    audioDirectory: args['--audio-dir'],
    outputDirectory: args['--output'],
    packBytes: args['--pack-size'] === undefined ? DEFAULT_PACK_BYTES : Number(args['--pack-size']),
  });
  console.log(JSON.stringify(report, null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
