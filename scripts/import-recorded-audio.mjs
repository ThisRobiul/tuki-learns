#!/usr/bin/env node
/**
 * Stage provenance-checked human pronunciation recordings without publishing.
 * Inputs are local acquisition manifests, not download URLs. The script copies
 * verified MP3 bytes unchanged, writes exact-text overrides and attribution, and
 * never substitutes a single word for an entire sentence or edits manifest.json.
 */
import { createHash } from 'node:crypto';
import { access, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const run = promisify(execFile);
const hash = (bytes, algorithm = 'sha256') => createHash(algorithm).update(bytes).digest('hex');
const normalize = (text) => text.normalize('NFC').replace(/\s+/gu, ' ').trim();
const spokenWord = (text) =>
  normalize(text)
    .replace(/[।.!?]+$/u, '')
    .trim();
const licenses = {
  CC0: { id: 'CC0-1.0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' },
  CC010: { id: 'CC0-1.0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' },
  CCBY40: { id: 'CC-BY-4.0', url: 'https://creativecommons.org/licenses/by/4.0/' },
  CCBYSA40: { id: 'CC-BY-SA-4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
};

export function checkedLicense(name, sourceUrl) {
  if (typeof name !== 'string') throw new Error('Missing recording license');
  const value = licenses[name.toUpperCase().replace(/[^A-Z0-9]/g, '')];
  if (!value) throw new Error(`Unsupported recording license: ${name}`);
  let supplied;
  try {
    supplied = new URL(sourceUrl);
  } catch {
    throw new Error('Invalid recording license URL');
  }
  const canonical = new URL(value.url);
  if (
    !['http:', 'https:'].includes(supplied.protocol) ||
    supplied.hostname !== canonical.hostname ||
    !`${supplied.pathname.replace(/\/$/, '')}/`.startsWith(canonical.pathname)
  )
    throw new Error('Recording license name and URL disagree');
  return value;
}

export function matchingKeys(item, catalogue) {
  if (
    !item ||
    !['bn', 'en'].includes(item.language) ||
    typeof item.text !== 'string' ||
    typeof item.sourceWord !== 'string'
  )
    throw new Error('Recording needs language, text, and exact sourceWord');
  const term = spokenWord(item.text);
  if (!term || term !== spokenWord(item.sourceWord))
    throw new Error(`Recording word mismatch: ${item.text}`);
  return catalogue
    .filter((entry) => entry.language === item.language && spokenWord(entry.text) === term)
    .map((entry) => entry.key);
}

function requiredText(item, key) {
  if (typeof item[key] !== 'string' || !item[key].trim())
    throw new Error(`Missing ${key}: ${item.itemId ?? item.text}`);
  return item[key];
}

function httpsUrl(value, field) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`Invalid ${field}`);
  }
  if (url.protocol !== 'https:') throw new Error(`${field} must use HTTPS`);
  return url;
}

async function assertAbsent(destination) {
  try {
    await access(destination);
  } catch (e) {
    if (e.code === 'ENOENT') return;
    throw e;
  }
  throw new Error('Output directory already exists; choose a new candidate directory');
}

async function inspectAudio(file, row) {
  const probe = await run(
    'ffprobe',
    [
      '-v',
      'error',
      '-show_entries',
      'stream=sample_rate,channels:format=duration',
      '-of',
      'json',
      file,
    ],
    { timeout: 30000 },
  );
  const info = JSON.parse(probe.stdout);
  const stream = info.streams?.[0];
  if (!stream || Number(stream.sample_rate) !== row.sampleRate || stream.channels !== row.channels)
    throw new Error(`Audio format metadata mismatch: ${row.text}`);
  if (!Number.isFinite(Number(info.format?.duration)) || Number(info.format.duration) > 30)
    throw new Error(`Pronunciation recording exceeds 30 seconds: ${row.text}`);
  const { stdout } = await run(
    'ffmpeg',
    [
      '-hide_banner',
      '-v',
      'error',
      '-i',
      file,
      '-f',
      'f32le',
      '-ar',
      '24000',
      '-ac',
      '1',
      'pipe:1',
    ],
    { encoding: 'buffer', timeout: 30000, maxBuffer: 4 * 24000 * 31 },
  );
  if (!stdout.length || stdout.length % 4)
    throw new Error(`Empty/broken decoded recording: ${row.text}`);
  let squares = 0;
  let peak = 0;
  let overRange = 0;
  for (let i = 0; i < stdout.length; i += 4) {
    const value = stdout.readFloatLE(i);
    if (!Number.isFinite(value)) throw new Error(`Non-finite audio sample: ${row.text}`);
    squares += value * value;
    peak = Math.max(peak, Math.abs(value));
    if (Math.abs(value) > 1.001) overRange++;
  }
  const samples = stdout.length / 4;
  const duration = samples / 24000;
  const rms = Math.sqrt(squares / samples);
  if (duration < 0.1 || rms < 0.0005 || peak < 0.005 || overRange > samples * 0.001)
    throw new Error(`Silent, truncated, or over-range recording: ${row.text}`);
  if (!Number.isFinite(row.durationSeconds) || Math.abs(duration - row.durationSeconds) > 0.15)
    throw new Error(`Audio duration metadata mismatch: ${row.text}`);
  return {
    durationSeconds: duration,
    peak,
    rms,
    overRangeDecodedSamples: overRange,
    decoded: true,
  };
}

export async function importRecordings({
  manifestPaths,
  cataloguePath,
  vocabularyPath,
  outputDirectory,
}) {
  const destination = path.resolve(outputDirectory);
  await assertAbsent(destination);
  if (!Array.isArray(manifestPaths) || !manifestPaths.length)
    throw new Error('At least one acquisition manifest is required');
  const rawCatalogue = JSON.parse(await readFile(cataloguePath, 'utf8'));
  const catalogue = Array.isArray(rawCatalogue) ? rawCatalogue : rawCatalogue.entries;
  if (!Array.isArray(catalogue) || !catalogue.length)
    throw new Error('A nonempty source catalogue is required');
  for (const entry of catalogue) {
    if (
      !entry ||
      !['bn', 'en'].includes(entry.language) ||
      typeof entry.text !== 'string' ||
      entry.key !== `${entry.language}:${normalize(entry.text)}`
    )
      throw new Error('Catalogue contains an invalid key/text/language entry');
  }
  const vocabularySha256 = hash(await readFile(vocabularyPath));
  const chosenKeys = new Map();
  const files = new Map();
  const credits = [];
  const skippedAlternatives = [];
  const acquisitionErrors = [];
  const sourceManifests = [];
  for (const manifestPath of manifestPaths) {
    const raw = await readFile(manifestPath);
    const source = JSON.parse(raw.toString('utf8'));
    if (!Array.isArray(source.items)) throw new Error(`Manifest has no items: ${manifestPath}`);
    if (source.vocabularyFileSha256 && source.vocabularyFileSha256 !== vocabularySha256)
      throw new Error(`Vocabulary changed since source mapping: ${manifestPath}`);
    sourceManifests.push({
      file: path.basename(manifestPath),
      sha256: hash(raw),
      items: source.items.length,
      mappedRepositoryCommit: source.mappedRepositoryCommit ?? null,
      vocabularyFileSha256: source.vocabularyFileSha256 ?? null,
    });
    acquisitionErrors.push(...(source.errors ?? []));
    for (const row of source.items) {
      const keys = matchingKeys(row, catalogue);
      if (!keys.length) throw new Error(`No exact catalogue word key: ${row.text}`);
      const remainingKeys = keys.filter((key) => !chosenKeys.has(key));
      if (!remainingKeys.length) {
        skippedAlternatives.push({
          itemId: row.itemId,
          text: row.text,
          sourceUrl: row.sourceUrl,
          reason: 'Earlier manifest has priority for this exact word.',
        });
        continue;
      }
      const license = checkedLicense(row.license, row.licenseUrl);
      for (const name of [
        'itemId',
        'categoryId',
        'sourceTitle',
        'sourceUrl',
        'sourceFileUrl',
        'author',
        'changes',
        'reviewStatus',
        'originalPath',
        'originalSha256',
        'mp3Path',
        'mp3Sha256',
      ])
        requiredText(row, name);
      const page = httpsUrl(row.sourceUrl, 'sourceUrl');
      httpsUrl(row.sourceFileUrl, 'sourceFileUrl');
      if (
        !/\bverified\b/i.test(row.reviewStatus) ||
        /rejected|mismatch|unverified|not\s+(?:yet\s+)?verified/i.test(row.reviewStatus)
      )
        throw new Error(`Source verification missing or rejected: ${row.text}`);
      if (!/^[a-f0-9]{64}$/i.test(row.originalSha256) || !/^[a-f0-9]{64}$/i.test(row.mp3Sha256))
        throw new Error(`Invalid supplied SHA-256: ${row.text}`);
      if (!/\.mp3$/i.test(row.mp3Path))
        throw new Error('The importer accepts already-encoded MP3 files only');
      const originalPath = path.resolve(path.dirname(manifestPath), row.originalPath);
      const mp3Path = path.resolve(path.dirname(manifestPath), row.mp3Path);
      const original = await readFile(originalPath);
      const mp3 = await readFile(mp3Path);
      if (hash(original) !== row.originalSha256.toLowerCase())
        throw new Error(`Original SHA-256 mismatch: ${row.text}`);
      if (!mp3.length || mp3.length > 8 * 1024 * 1024 || hash(mp3) !== row.mp3Sha256.toLowerCase())
        throw new Error(`MP3 size or SHA-256 mismatch: ${row.text}`);
      if (page.hostname === 'commons.wikimedia.org') {
        if (
          !Number.isSafeInteger(row.sourcePageRevisionId) ||
          row.sourcePageRevisionId < 1 ||
          typeof row.sourceFileSha1 !== 'string' ||
          !/^[a-f0-9]{40}$/i.test(row.sourceFileSha1) ||
          hash(original, 'sha1') !== row.sourceFileSha1.toLowerCase()
        )
          throw new Error(`Commons revision or original SHA-1 mismatch: ${row.text}`);
        const permanent = httpsUrl(row.sourcePermanentUrl, 'sourcePermanentUrl');
        if (
          permanent.hostname !== page.hostname ||
          permanent.searchParams.get('oldid') !== String(row.sourcePageRevisionId)
        )
          throw new Error(`Commons permanent revision URL mismatch: ${row.text}`);
      }
      const signal = await inspectAudio(mp3Path, row);
      const filename = `recorded-${row.language}-${row.mp3Sha256.slice(0, 20).toLowerCase()}.mp3`;
      if (files.has(filename) && !files.get(filename).equals(mp3))
        throw new Error('Recording filename hash collision');
      files.set(filename, mp3);
      for (const key of remainingKeys) chosenKeys.set(key, filename);
      // Retain the source's exact attribution and immutable Commons identities.
      // Do not infer listening approval from source/decoding verification.
      const { originalPath: _original, mp3Path: _mp3, authorHtml: _html, ...provenance } = row;
      // Some Commons records require a credit different from the account name.
      // Keep both; consumers should display attribution and must not inject the
      // optional source HTML fields as markup.
      const attribution =
        typeof row.attribution === 'string' && row.attribution.trim()
          ? row.attribution
          : row.author;
      credits.push({
        ...provenance,
        author: row.author.replace(/<[^>]*>/g, ''),
        attribution: attribution.replace(/<[^>]*>/g, ''),
        license: license.id,
        licenseUrl: license.url,
        originalLicenseLabel: row.license,
        originalLicenseUrl: row.licenseUrl,
        file: filename,
        keys: remainingKeys,
        humanListeningApproved: row.humanListeningApproved === true,
        importSignalChecks: signal,
        importerChanges: 'None: copied the provenance-verified MP3 bytes unchanged.',
      });
    }
  }
  if (!chosenKeys.size) throw new Error('No verified recordings matched the catalogue');
  const overrides = Object.fromEntries(chosenKeys);
  const report = {
    format: 'tuki-recorded-audio-overrides-v1',
    status: 'candidate; main audio manifest not changed',
    vocabularyFileSha256: vocabularySha256,
    sourceManifests,
    recordings: credits.length,
    phraseKeys: chosenKeys.size,
    uniqueMp3Files: files.size,
    bytes: [...files.values()].reduce((sum, data) => sum + data.length, 0),
    humanListeningApproved: credits.every((row) => row.humanListeningApproved),
    audioBytesChangedByImporter: false,
    skippedAlternatives,
    acquisitionErrors,
    items: credits,
  };
  await mkdir(path.dirname(destination), { recursive: true });
  const staging = await mkdtemp(
    path.join(path.dirname(destination), `.${path.basename(destination)}-staging-`),
  );
  let published = false;
  try {
    for (const [file, bytes] of files) {
      await writeFile(path.join(staging, file), bytes, { flag: 'wx' });
      if (hash(await readFile(path.join(staging, file))) !== hash(bytes))
        throw new Error(`Written MP3 changed: ${file}`);
    }
    await writeFile(
      path.join(staging, 'recording-overrides.json'),
      `${JSON.stringify(overrides, null, 2)}\n`,
      { flag: 'wx' },
    );
    await writeFile(
      path.join(staging, 'recording-credits.json'),
      `${JSON.stringify(report, null, 2)}\n`,
      { flag: 'wx' },
    );
    await assertAbsent(destination);
    await rename(staging, destination);
    published = true;
    return report;
  } finally {
    if (!published) await rm(staging, { recursive: true, force: true });
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help')) {
    console.log(
      'Usage: node scripts/import-recorded-audio.mjs --recordings source.json [--recordings another.json] --catalogue catalogue.json --vocabulary src/content/vocabulary.ts --output /path/new-candidate-directory',
    );
    return;
  }
  const options = { manifestPaths: [] };
  const names = {
    '--catalogue': 'cataloguePath',
    '--vocabulary': 'vocabularyPath',
    '--output': 'outputDirectory',
  };
  for (let i = 0; i < args.length; i += 2) {
    if (!args[i + 1]) throw new Error(`Missing value: ${args[i]}`);
    if (args[i] === '--recordings') options.manifestPaths.push(args[i + 1]);
    else if (names[args[i]]) options[names[args[i]]] = args[i + 1];
    else throw new Error(`Unknown option: ${args[i]}`);
  }
  if (!options.cataloguePath || !options.vocabularyPath || !options.outputDirectory)
    throw new Error('Missing --catalogue, --vocabulary, or --output; use --help');
  const report = await importRecordings(options);
  console.log(
    JSON.stringify(
      {
        recordings: report.recordings,
        phraseKeys: report.phraseKeys,
        bytes: report.bytes,
        humanListeningApproved: report.humanListeningApproved,
        acquisitionErrors: report.acquisitionErrors.length,
        output: path.resolve(options.outputDirectory),
      },
      null,
      2,
    ),
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
