#!/usr/bin/env node
/** Offline asset generator. Dry-run by default; never sends a request without --generate. */
import { createHash, randomUUID } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { lstat, mkdir, readFile, readdir, realpath, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import reviewedSpokenOverrides from './reviewed-spoken-overrides.json' with { type: 'json' };

export const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
export const MODEL = 'gemini-3.8-flash-tts';
// Verified against Google's read-only voice catalogue on 2026-12-03.
export const VOICE = 'en-us-fola';
export const STYLES = Object.freeze({
  bn: 'Speak in natural Bangladeshi Bengali (bn-BD), like a warm, patient adult teacher. Use clear, accurate standard Bengali pronunciation and a gentle conversational rhythm. Say each isolated word clearly with a short pause; read sentences with natural intonation. Use a normal, unforced human tone. Do not sing, exaggerate, spell out letters, or add any words.',
  en: 'Speak in clear, natural English, like a warm, patient adult teacher. Use accurate pronunciation and a gentle conversational rhythm. Say each isolated word clearly with a short pause; read sentences with natural intonation. Preserve any Bengali words with natural Bangladeshi Bengali pronunciation. Use a normal, unforced human tone. Do not sing, exaggerate, or add any words. Read isolated alphabet letters as letter names.',
});
const FORMAT = 'tuki-google-tts-v1';
const SAMPLE_RATE = 24000;
const MAX_RESPONSE_BYTES = 48 * 1024 * 1024;
const MAX_AUDIO_BYTES = 32 * 1024 * 1024;
const MAX_WAIT_MS = 60000;
const exec = promisify(execFile);
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
const jsonBytes = (value) => `${JSON.stringify(value, null, 2)}\n`;
const normalize = (text) => text.normalize('NFC').replace(/\s+/g, ' ').trim();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function spokenText(text, language) {
  const reviewed = reviewedSpokenOverrides[`${language}:${text}`];
  if (reviewed !== undefined) return reviewed;
  const blank = language === 'bn' ? 'ফাঁকা ঘর' : 'blank';
  for (const [written, letters] of [
    ['b _ o k', ['B', blank, 'O', 'K']],
    ['f _ s h', ['F', blank, 'S', 'H']],
    ['s t _ r', ['S', 'T', blank, 'R']],
  ])
    text = text.replaceAll(written, letters.join(', '));
  return text.replace(/_+/g, blank);
}

export function validateCatalogue(input) {
  const entries = Array.isArray(input) ? input : input?.entries;
  if (!Array.isArray(entries) || !entries.length)
    throw new Error('Catalogue must be a nonempty array');
  const seen = new Set();
  return entries.map((entry) => {
    if (!entry || !['bn', 'en'].includes(entry.language) || typeof entry.text !== 'string')
      throw new Error('Invalid catalogue entry');
    const text = normalize(entry.text);
    if (!text || text !== entry.text || entry.key !== `${entry.language}:${text}`)
      throw new Error('Catalogue key must match its normalized text exactly');
    if (seen.has(entry.key)) throw new Error(`Duplicate catalogue key: ${entry.key}`);
    seen.add(entry.key);
    const actual = entry.spokenText ?? spokenText(text, entry.language);
    if (typeof actual !== 'string' || !normalize(actual))
      throw new Error('Empty spoken transcript');
    return { key: entry.key, text, language: entry.language, spokenText: normalize(actual) };
  });
}

/** Style is metadata, never prefixed to the words that the learner will hear. */
export function buildRequest(entry, { voice = VOICE, format = 'wav' } = {}) {
  if (!/^[a-zA-Z0-9_-]{1,200}$/.test(voice)) throw new Error('Invalid Google voice identifier');
  if (!['wav', 'pcm'].includes(format)) throw new Error('Audio format must be wav or pcm');
  return {
    model: MODEL,
    input: [
      {
        type: 'user_input',
        content: [
          {
            type: 'text',
            text: entry.spokenText,
            annotations: [{ type: 'speech_metadata', style: STYLES[entry.language] }],
          },
        ],
      },
    ],
    response_format: {
      type: 'audio',
      mime_type: format === 'wav' ? 'audio/wav' : 'audio/l16',
      sample_rate: SAMPLE_RATE,
    },
    generation_config: { speech_config: [{ voice }] },
    store: false,
    stream: false,
  };
}

export function pcmToWav(pcm) {
  if (!Buffer.isBuffer(pcm) || pcm.length < 2 || pcm.length % 2)
    throw new Error('Invalid 16-bit PCM bytes');
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(SAMPLE_RATE, 24);
  header.writeUInt32LE(SAMPLE_RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

export function inspectWav(bytes) {
  if (
    bytes.length > MAX_AUDIO_BYTES ||
    bytes.length < 44 ||
    bytes.toString('ascii', 0, 4) !== 'RIFF' ||
    bytes.toString('ascii', 8, 12) !== 'WAVE'
  )
    throw new Error('Response is not a supported WAV');
  if (bytes.readUInt32LE(4) + 8 !== bytes.length)
    throw new Error('Truncated or oversized WAV container');
  let format, pcm;
  for (let offset = 12; offset + 8 <= bytes.length;) {
    const type = bytes.toString('ascii', offset, offset + 4);
    const length = bytes.readUInt32LE(offset + 4);
    const start = offset + 8,
      end = start + length;
    if (end > bytes.length) throw new Error('Truncated WAV chunk');
    if (type === 'fmt ') {
      if (format || length < 16) throw new Error('Invalid WAV format chunk');
      format = {
        encoding: bytes.readUInt16LE(start),
        channels: bytes.readUInt16LE(start + 2),
        sampleRate: bytes.readUInt32LE(start + 4),
        byteRate: bytes.readUInt32LE(start + 8),
        blockAlign: bytes.readUInt16LE(start + 12),
        bits: bytes.readUInt16LE(start + 14),
      };
    }
    if (type === 'data') {
      if (pcm) throw new Error('Multiple WAV data chunks are unsupported');
      pcm = bytes.subarray(start, end);
    }
    offset = end + (length % 2);
  }
  if (
    !format ||
    format.encoding !== 1 ||
    format.channels !== 1 ||
    format.sampleRate !== SAMPLE_RATE ||
    format.bits !== 16 ||
    format.blockAlign !== 2 ||
    format.byteRate !== SAMPLE_RATE * 2 ||
    !pcm ||
    pcm.length % 2
  )
    throw new Error('Expected 24 kHz mono signed 16-bit WAV');
  const duration = pcm.length / (SAMPLE_RATE * 2);
  if (duration < 0.08 || duration > 600) throw new Error('Audio duration outside 0.08–600 seconds');
  let peak = 0,
    squares = 0,
    clipped = 0;
  for (let i = 0; i < pcm.length; i += 2) {
    const value = pcm.readInt16LE(i);
    peak = Math.max(peak, Math.abs(value));
    squares += value * value;
    if (Math.abs(value) >= 32760) clipped++;
  }
  const rms = Math.sqrt(squares / (pcm.length / 2));
  if (peak < 32 || rms < 2) throw new Error('Audio is silent or too quiet');
  if (clipped / (pcm.length / 2) > 0.01) throw new Error('Audio clipping exceeds 1% of samples');
  return {
    durationSeconds: duration,
    sampleRate: SAMPLE_RATE,
    channels: 1,
    peak,
    rms,
    clippedSamples: clipped,
  };
}

/** The raw REST response uses steps, not the SDK-only output_audio convenience field. */
export function extractAudio(response) {
  if (response?.status && response.status !== 'completed')
    throw new Error('Google interaction did not complete');
  const audio = (response?.steps ?? [])
    .filter((step) => step.type === 'model_output')
    .flatMap((step) => step.content ?? [])
    .filter((part) => part.type === 'audio');
  if (audio.length !== 1) throw new Error('Expected exactly one generated audio block');
  const item = audio[0];
  if (
    (item.sample_rate !== undefined && item.sample_rate !== SAMPLE_RATE) ||
    (item.channels !== undefined && item.channels !== 1)
  )
    throw new Error('Unexpected generated audio sample rate or channel count');
  if (
    typeof item.data !== 'string' ||
    !item.data.length ||
    item.data.length > (MAX_AUDIO_BYTES * 4) / 3 + 4 ||
    item.data.length % 4 !== 0 ||
    !/^[A-Za-z0-9+/]*={0,2}$/.test(item.data)
  )
    throw new Error('Missing, oversized or invalid audio base64');
  const bytes = Buffer.from(item.data, 'base64');
  if (bytes.toString('base64') !== item.data) throw new Error('Noncanonical audio base64');
  const mime = item.mime_type;
  let wav;
  if (mime === 'audio/wav' || mime === 'audio/x-wav') wav = bytes;
  else if (
    typeof mime === 'string' &&
    /^audio\/l16(?:;\s*(?:rate=24000|channels=1|codec=pcm))*$/i.test(mime)
  )
    wav = pcmToWav(bytes);
  else throw new Error('Unsupported audio MIME type or sample rate');
  return { wav, sourceMime: mime, quality: inspectWav(wav) };
}

export function retryAfterMs(value, now = Date.now()) {
  if (!value) return null;
  if (/^\d+(?:\.\d+)?$/.test(value)) return Math.ceil(Number(value) * 1000);
  const time = Date.parse(value);
  return Number.isFinite(time) ? Math.max(0, time - now) : null;
}

export class RetryLaterError extends Error {
  constructor(retryAt) {
    super(`Google requested a pause; resume after ${new Date(retryAt).toISOString()}`);
    this.retryAt = retryAt;
  }
}

async function responseJson(response) {
  if (Number(response.headers.get('content-length')) > MAX_RESPONSE_BYTES)
    throw new Error('Google response too large');
  const chunks = [];
  let length = 0;
  if (!response.body) throw new Error('Google returned an empty response');
  const reader = response.body.getReader();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.length;
      if (length > MAX_RESPONSE_BYTES) {
        await reader.cancel();
        throw new Error('Google response too large');
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new Error('Google returned invalid JSON');
  }
}

export async function requestAudio(
  request,
  {
    apiKey,
    fetchImpl = fetch,
    sleepImpl = sleep,
    now = Date.now,
    retries = 2,
    requestTimeoutMs = 120000,
  } = {},
) {
  if (!apiKey || typeof apiKey !== 'string' || /[\r\n]/.test(apiKey))
    throw new Error('Set GEMINI_API_KEY privately in the local environment');
  if (!Number.isSafeInteger(retries) || retries < 0 || retries > 3)
    throw new Error('Retries must be 0–3');
  if (
    !Number.isSafeInteger(requestTimeoutMs) ||
    requestTimeoutMs < 1000 ||
    requestTimeoutMs > 600000
  )
    throw new Error('Request timeout must be 1000–600000 ms');
  for (let attempt = 0; attempt <= retries; attempt++) {
    let response;
    try {
      response = await fetchImpl(ENDPOINT, {
        method: 'POST',
        redirect: 'error',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify(request),
        signal: AbortSignal.timeout(requestTimeoutMs),
      });
    } catch {
      throw new Error(
        'Google request interrupted; no automatic retry after an ambiguous network failure',
      );
    }
    if (response.ok) return extractAudio(await responseJson(response));
    const wait = Math.max(
      retryAfterMs(response.headers.get('retry-after'), now()) ?? 0,
      2000 * 2 ** attempt,
    );
    await response.body?.cancel();
    if (![429, 500, 502, 503, 504].includes(response.status))
      throw new Error(
        `Google HTTP ${response.status}; check model, voice, credentials and account access`,
      );
    if (attempt === retries || wait > MAX_WAIT_MS) throw new RetryLaterError(now() + wait);
    await sleepImpl(wait);
  }
}

async function writeJsonAtomic(file, value) {
  const temporary = `${file}.${randomUUID()}.tmp`;
  await writeFile(temporary, jsonBytes(value), { flag: 'wx', mode: 0o600 });
  try {
    await rename(temporary, file);
  } finally {
    await rm(temporary, { force: true });
  }
}

async function regularFile(file) {
  try {
    const stat = await lstat(file);
    if (!stat.isFile() || stat.isSymbolicLink())
      throw new Error('Build file must be a regular file');
    return await readFile(file);
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

async function encodeMp3(wav, output) {
  const source = `${output}.input.wav`;
  await writeFile(source, wav, { flag: 'wx' });
  try {
    await exec(
      'ffmpeg',
      [
        '-nostdin',
        '-v',
        'error',
        '-n',
        '-i',
        source,
        '-map_metadata',
        '-1',
        '-ac',
        '1',
        '-ar',
        String(SAMPLE_RATE),
        '-c:a',
        'libmp3lame',
        '-b:a',
        '64k',
        '-f',
        'mp3',
        output,
      ],
      { timeout: 120000, maxBuffer: 8192 },
    );
    await exec('ffmpeg', ['-nostdin', '-v', 'error', '-i', output, '-f', 'null', '-'], {
      timeout: 120000,
      maxBuffer: 8192,
    });
    const probe = await exec(
      'ffprobe',
      [
        '-v',
        'error',
        '-select_streams',
        'a:0',
        '-show_entries',
        'stream=codec_name,sample_rate,channels:format=duration',
        '-of',
        'json',
        output,
      ],
      { timeout: 30000, maxBuffer: 8192 },
    );
    const info = JSON.parse(probe.stdout);
    if (
      info.streams?.[0]?.codec_name !== 'mp3' ||
      Number(info.streams[0].sample_rate) !== SAMPLE_RATE ||
      info.streams[0].channels !== 1 ||
      !(Number(info.format?.duration) > 0)
    )
      throw new Error('MP3 verification failed');
  } catch {
    throw new Error('MP3 encode/decode verification failed; check FFmpeg and FFprobe');
  } finally {
    await rm(source, { force: true });
  }
}

/** Resumes only this generator's exact catalogue/configuration; never edits public/audio. */
export async function generateAudio(
  {
    catalogue,
    outputDirectory,
    generate = false,
    language = 'all',
    voice = VOICE,
    format = 'wav',
    maxNew = 1,
    intervalMs = 20000,
    retries = 2,
    requestTimeoutMs = 120000,
    apiKey = process.env.GEMINI_API_KEY,
  },
  dependencies = {},
) {
  const entries = validateCatalogue(catalogue).filter(
    (entry) => language === 'all' || entry.language === language,
  );
  if (!['all', 'bn', 'en'].includes(language) || !entries.length)
    throw new Error('No phrases for the selected language');
  if (!Number.isSafeInteger(maxNew) || maxNew < 1 || maxNew > entries.length)
    throw new Error('max-new must be 1 to the selected phrase count');
  if (!Number.isSafeInteger(intervalMs) || intervalMs < 1000 || intervalMs > 60000)
    throw new Error('interval-ms must be 1000–60000');
  if (!Number.isSafeInteger(retries) || retries < 0 || retries > 3)
    throw new Error('retries must be 0–3');
  if (
    !Number.isSafeInteger(requestTimeoutMs) ||
    requestTimeoutMs < 1000 ||
    requestTimeoutMs > 600000
  )
    throw new Error('request-timeout-ms must be 1000–600000');
  const firstRequest = buildRequest(entries[0], { voice, format });
  const config = {
    format: FORMAT,
    model: MODEL,
    voice,
    audioFormat: format,
    styles: STYLES,
    entries,
  };
  const fingerprint = digest(JSON.stringify(config));
  const plan = {
    dryRun: !generate,
    model: MODEL,
    voice,
    language,
    phraseKeys: entries.length,
    bn: entries.filter((entry) => entry.language === 'bn').length,
    en: entries.filter((entry) => entry.language === 'en').length,
    transcriptOverrides: entries.filter((entry) => entry.spokenText !== entry.text).length,
    maxNew,
    intervalMs,
    retries,
    requestTimeoutMs,
    fingerprint,
    requestExample: firstRequest,
    fullPackListeningApproved: false,
  };
  if (!generate) return plan;
  if (!apiKey) throw new Error('Set GEMINI_API_KEY privately in the local environment');
  if (!outputDirectory) throw new Error('Generation requires a separate --output directory');
  const destination = path.resolve(outputDirectory);
  const publicDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public');
  if (destination === publicDirectory || destination.startsWith(`${publicDirectory}${path.sep}`))
    throw new Error('Generate into a staging directory outside public; install only after review');
  await mkdir(destination, { recursive: true });
  const outputStat = await lstat(destination);
  if (!outputStat.isDirectory() || outputStat.isSymbolicLink())
    throw new Error('Output must be a real directory');
  const canonicalDestination = await realpath(destination);
  const canonicalPublic = await realpath(publicDirectory);
  if (
    canonicalDestination === canonicalPublic ||
    canonicalDestination.startsWith(`${canonicalPublic}${path.sep}`)
  )
    throw new Error('Output resolves inside public; choose a separate staging directory');
  const stateFile = path.join(destination, 'generation-state.json');
  const previous = await regularFile(stateFile);
  let state;
  if (previous) {
    state = JSON.parse(previous.toString('utf8'));
    if (
      state.format !== FORMAT ||
      state.fingerprint !== fingerprint ||
      !state.completed ||
      Array.isArray(state.completed)
    )
      throw new Error('Output belongs to a different catalogue or voice configuration');
  } else {
    if ((await readdir(destination)).length)
      throw new Error('Output is nonempty and is not a resumable Google build');
    state = {
      format: FORMAT,
      fingerprint,
      model: MODEL,
      voice,
      audioFormat: format,
      expectedKeys: entries.length,
      completed: {},
      createdAt: new Date().toISOString(),
    };
    await writeJsonAtomic(stateFile, state);
  }
  const now = dependencies.now ?? Date.now;
  if (state.retryAt && state.retryAt > now()) throw new RetryLaterError(state.retryAt);
  const knownKeys = new Set(entries.map((entry) => entry.key));
  for (const key of Object.keys(state.completed))
    if (!knownKeys.has(key)) throw new Error('Checkpoint contains an unknown phrase');
  const manifest = {};
  let produced = 0,
    reused = 0;
  const wait = dependencies.sleepImpl ?? sleep;
  const encode = dependencies.encodeImpl ?? encodeMp3;
  let lastRequestAt = 0;
  for (const entry of entries) {
    const id = digest(`${fingerprint}\n${entry.key}`);
    const file = `google-${id.slice(0, 24)}.mp3`,
      wavFile = `google-${id.slice(0, 24)}.wav`;
    const mp3Path = path.join(destination, file),
      wavPath = path.join(destination, wavFile);
    const cached = state.completed[entry.key];
    if (cached) {
      const mp3 = await regularFile(mp3Path),
        wav = await regularFile(wavPath);
      if (
        cached.file !== file ||
        cached.wavFile !== wavFile ||
        !mp3 ||
        !wav ||
        digest(mp3) !== cached.mp3Sha256 ||
        digest(wav) !== cached.wavSha256
      )
        throw new Error(
          'Cached clip is missing or changed; restore it or use a new staging directory',
        );
      manifest[entry.key] = file;
      reused++;
      continue;
    }
    if (produced >= maxNew) continue;
    if ((await regularFile(mp3Path)) || (await regularFile(wavPath)))
      throw new Error(
        'Uncommitted audio exists; inspect it before resuming (nothing was overwritten)',
      );
    if (lastRequestAt) await wait(Math.max(0, intervalMs - (now() - lastRequestAt)));
    lastRequestAt = now();
    let result;
    try {
      result = await requestAudio(buildRequest(entry, { voice, format }), {
        apiKey,
        fetchImpl: dependencies.fetchImpl,
        sleepImpl: wait,
        now,
        retries,
        requestTimeoutMs,
      });
    } catch (error) {
      if (error instanceof RetryLaterError) {
        state.retryAt = error.retryAt;
        await writeJsonAtomic(stateFile, state);
      }
      throw error;
    }
    const temporary = path.join(destination, `.encoding-${randomUUID()}.mp3`);
    try {
      await encode(result.wav, temporary);
      const mp3 = await regularFile(temporary);
      if (!mp3?.length) throw new Error('Encoder produced an empty MP3');
      // Exclusive writes refuse to replace any existing audio even after an interruption.
      await writeFile(wavPath, result.wav, { flag: 'wx' });
      await writeFile(mp3Path, mp3, { flag: 'wx' });
      state.completed[entry.key] = {
        file,
        wavFile,
        text: entry.text,
        spokenText: entry.spokenText,
        language: entry.language,
        sourceMime: result.sourceMime,
        wavSha256: digest(result.wav),
        mp3Sha256: digest(mp3),
        bytes: mp3.length,
        ...result.quality,
        generatedAt: new Date().toISOString(),
      };
      delete state.retryAt;
      await writeJsonAtomic(stateFile, state);
      manifest[entry.key] = file;
      produced++;
    } finally {
      await rm(temporary, { force: true });
    }
  }
  const report = {
    ...plan,
    dryRun: false,
    produced,
    reused,
    completedKeys: Object.keys(manifest).length,
    complete: Object.keys(manifest).length === entries.length,
    generatedAt: new Date().toISOString(),
    fullPackListeningApproved: false,
  };
  delete report.requestExample;
  await writeJsonAtomic(path.join(destination, 'generation-report.json'), report);
  await writeJsonAtomic(path.join(destination, 'manifest.partial.json'), manifest);
  // A deployment-shaped manifest is created only with every selected phrase verified.
  if (report.complete) await writeJsonAtomic(path.join(destination, 'manifest.json'), manifest);
  return report;
}

async function main() {
  const argv = process.argv.slice(2),
    args = {};
  if (argv.includes('--help')) {
    console.log(
      'Usage: node scripts/generate-google-audio.mjs --catalogue /path/catalogue.json [--language bn|en|all] [--voice en-us-fola] [--format wav|pcm] [--generate --output /path/staging --max-new 1 --interval-ms 20000 --retries 0 --request-timeout-ms 120000]',
    );
    return;
  }
  for (let i = 0; i < argv.length; i++) {
    const option = argv[i];
    if (option === '--generate') {
      args.generate = true;
      continue;
    }
    if (
      ![
        '--catalogue',
        '--output',
        '--language',
        '--voice',
        '--format',
        '--max-new',
        '--interval-ms',
        '--retries',
        '--request-timeout-ms',
      ].includes(option) ||
      !argv[i + 1] ||
      argv[i + 1].startsWith('--')
    )
      throw new Error(`Unknown or incomplete option: ${option}`);
    if (args[option] !== undefined) throw new Error(`Duplicate option: ${option}`);
    args[option] = argv[++i];
  }
  if (!args['--catalogue'])
    throw new Error('Required: --catalogue. Default is a local dry-run; use --help.');
  const result = await generateAudio({
    catalogue: JSON.parse(await readFile(args['--catalogue'], 'utf8')),
    outputDirectory: args['--output'],
    generate: args.generate ?? false,
    language: args['--language'] ?? 'all',
    voice: args['--voice'] ?? VOICE,
    format: args['--format'] ?? 'wav',
    maxNew: args['--max-new'] ? Number(args['--max-new']) : 1,
    intervalMs: args['--interval-ms'] ? Number(args['--interval-ms']) : 20000,
    retries: args['--retries'] === undefined ? 2 : Number(args['--retries']),
    requestTimeoutMs: args['--request-timeout-ms'] ? Number(args['--request-timeout-ms']) : 120000,
  });
  console.log(JSON.stringify(result, null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
