import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, readFile, writeFile, rm, access } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  ENDPOINT,
  MODEL,
  STYLES,
  RetryLaterError,
  buildRequest,
  extractAudio,
  generateAudio,
  inspectWav,
  pcmToWav,
  requestAudio,
  retryAfterMs,
  validateCatalogue,
} from '../generate-google-audio.mjs';

const catalogue = [
  { key: 'bn:গরু', text: 'গরু', language: 'bn' },
  { key: 'en:Cow', text: 'Cow', language: 'en' },
];
function tone() {
  const pcm = Buffer.alloc((24000 / 4) * 2);
  for (let i = 0; i < pcm.length / 2; i++)
    pcm.writeInt16LE(Math.round(3000 * Math.sin((i * 440 * 2 * Math.PI) / 24000)), i * 2);
  return pcm;
}
const wav = pcmToWav(tone());
const restResponse = (data = wav, mime = 'audio/wav') => ({
  id: 'fixture-interaction',
  status: 'completed',
  steps: [
    {
      type: 'model_output',
      content: [{ type: 'audio', mime_type: mime, data: data.toString('base64') }],
    },
  ],
});
const response = () =>
  new Response(JSON.stringify(restResponse()), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });

test('catalogue keys are preserved while gap exercises receive explicit spoken transcripts', () => {
  const key = 'en:Which letter is missing in b _ o k?';
  const [entry] = validateCatalogue([{ key, language: 'en', text: key.slice(3) }]);
  assert.equal(entry.key, key);
  assert.equal(entry.spokenText, 'Which letter is missing in B, blank, O, K?');
  const request = buildRequest(entry);
  assert.equal(request.model, MODEL);
  assert.equal(request.input[0].content[0].text, entry.spokenText);
  assert.equal(request.input[0].content[0].annotations[0].style, STYLES.en);
  assert.deepEqual(request.generation_config.speech_config, [{ voice: 'en-us-fola' }]);
  assert.equal(request.store, false);
  assert.equal(request.stream, false);
  assert.deepEqual(request.response_format, {
    type: 'audio',
    mime_type: 'audio/wav',
    sample_rate: 24000,
  });
  assert.throws(() => validateCatalogue([{ ...catalogue[0], key: 'bn:কুকুর' }]), /key must match/);
  assert.throws(() => validateCatalogue([catalogue[0], catalogue[0]]), /Duplicate/);
  assert.throws(() => buildRequest(entry, { voice: 'Fola\nsecret' }), /identifier/);
});

test('reviewed written notation becomes spoken questions without changing keys or giving answers', () => {
  const rows = [
    { language: 'bn', text: 'ক + ে = ?' },
    { language: 'bn', text: '১২ ÷ ৩ = কত?' },
    { language: 'bn', text: 'b _ o k-এ কোন অক্ষর বসবে?' },
    { language: 'en', text: 'What is 10 + 10?' },
  ].map((row) => ({ ...row, key: `${row.language}:${row.text}` }));
  const entries = validateCatalogue(rows);
  assert.deepEqual(
    entries.map((entry) => entry.key),
    rows.map((entry) => entry.key),
  );
  assert.equal(entries[0].spokenText, 'ক-এর সঙ্গে এ-কার যোগ করলে কী হয়?'.normalize('NFC'));
  assert.equal(entries[1].spokenText, 'বারোকে তিন দিয়ে ভাগ করলে কত হয়?'.normalize('NFC'));
  assert.equal(entries[2].spokenText, 'বি, ফাঁকা ঘর, ও, কে। ফাঁকা ঘরে কোন ইংরেজি অক্ষরটি বসবে?');
  assert.equal(entries[3].spokenText, 'What is ten plus ten?');
  for (const entry of entries)
    assert.equal(buildRequest(entry).input[0].content[0].text, entry.spokenText);
});

test('documented REST audio and PCM outputs decode, but ambiguous/truncated/wrong-rate audio cannot pass', () => {
  const decoded = extractAudio(restResponse());
  assert.deepEqual(decoded.wav, wav);
  assert.equal(decoded.quality.durationSeconds, 0.25);
  assert.equal(decoded.quality.sampleRate, 24000);
  const raw = extractAudio(restResponse(tone(), 'audio/l16;rate=24000;channels=1'));
  assert.deepEqual(raw.wav, wav);
  const wrongMetadata = restResponse(tone(), 'audio/l16');
  wrongMetadata.steps[0].content[0].sample_rate = 16000;
  assert.throws(() => extractAudio(wrongMetadata), /sample rate/);
  assert.throws(() => extractAudio(restResponse(tone(), 'audio/l16;rate=16000')), /MIME/);
  assert.throws(
    () => extractAudio({ output_audio: { data: wav.toString('base64') } }),
    /exactly one/,
  );
  assert.throws(
    () => extractAudio({ ...restResponse(), status: 'in_progress' }),
    /did not complete/,
  );
  const two = restResponse();
  two.steps[0].content.push(two.steps[0].content[0]);
  assert.throws(() => extractAudio(two), /exactly one/);
  assert.throws(() => extractAudio(restResponse(wav.subarray(0, wav.length - 2))), /Truncated/);
  const alteredRate = Buffer.from(wav);
  alteredRate.writeUInt32LE(16000, 24);
  assert.throws(() => inspectWav(alteredRate), /24 kHz/);
  assert.throws(() => inspectWav(pcmToWav(Buffer.alloc(4800))), /silent/);
  const invalid = restResponse();
  invalid.steps[0].content[0].data = '!not-base64';
  assert.throws(() => extractAudio(invalid), /base64/);
});

test('API key stays in its header; redirects are disabled and Retry-After is respected', async () => {
  const waits = [],
    calls = [];
  const request = buildRequest(validateCatalogue(catalogue)[0]);
  const result = await requestAudio(request, {
    apiKey: 'fixture-private-key',
    fetchImpl: async (url, options) => {
      calls.push({ url, options });
      return calls.length === 1
        ? new Response('Do not log response body fixture-private-key', {
            status: 429,
            headers: { 'retry-after': '7' },
          })
        : response();
    },
    sleepImpl: async (ms) => {
      waits.push(ms);
    },
  });
  assert.equal(calls.length, 2);
  assert.deepEqual(waits, [7000]);
  assert.equal(calls[0].url, ENDPOINT);
  assert.equal(calls[0].options.redirect, 'error');
  assert.equal(calls[0].options.headers['x-goog-api-key'], 'fixture-private-key');
  assert.ok(!calls[0].options.body.includes('fixture-private-key'));
  assert.deepEqual(result.wav, wav);
  assert.equal(
    retryAfterMs('Thu, 03 Dec 2026 02:00:30 GMT', Date.parse('2026-12-03T02:00:00Z')),
    30000,
  );
});

test('long server cooldown, authentication errors and ambiguous network failures never loop', async () => {
  const request = buildRequest(validateCatalogue(catalogue)[0]);
  let calls = 0;
  const fetchImpl = async () => {
    calls++;
    return new Response('', { status: 429, headers: { 'retry-after': '600' } });
  };
  await assert.rejects(
    requestAudio(request, { apiKey: 'private-value', fetchImpl, now: () => 1000 }),
    (error) => error instanceof RetryLaterError && error.retryAt === 601000,
  );
  assert.equal(calls, 1);
  calls = 0;
  await assert.rejects(
    requestAudio(request, {
      apiKey: 'private-value',
      fetchImpl: async () => {
        calls++;
        return new Response('private-value', { status: 403 });
      },
    }),
    (error) => /HTTP 403/.test(error.message) && !error.message.includes('private-value'),
  );
  assert.equal(calls, 1);
  calls = 0;
  await assert.rejects(
    requestAudio(request, {
      apiKey: 'private-value',
      fetchImpl: async () => {
        calls++;
        throw new Error('private-value');
      },
    }),
    (error) => /interrupted/.test(error.message) && !error.message.includes('private-value'),
  );
  assert.equal(calls, 1);
});

test('zero retries makes exactly one POST and long-form timeout stays explicitly bounded', async () => {
  const request = buildRequest(validateCatalogue(catalogue)[0]);
  let calls = 0;
  await assert.rejects(
    requestAudio(request, {
      apiKey: 'fixture-only',
      retries: 0,
      requestTimeoutMs: 600000,
      now: () => 1000,
      fetchImpl: async (_url, options) => {
        calls++;
        assert.equal(options.signal.aborted, false);
        return new Response('', { status: 503, headers: { 'retry-after': '3' } });
      },
      sleepImpl: async () => {
        assert.fail('zero retry mode must not sleep and retry');
      },
    }),
    (error) => error instanceof RetryLaterError && error.retryAt === 4000,
  );
  assert.equal(calls, 1);
  await assert.rejects(
    requestAudio(request, {
      apiKey: 'fixture-only',
      requestTimeoutMs: 600001,
      fetchImpl: async () => {
        assert.fail('invalid timeout must fail before a request');
      },
    }),
    /timeout/,
  );
  const plan = await generateAudio({ catalogue, retries: 0, requestTimeoutMs: 600000 });
  assert.equal(plan.retries, 0);
  assert.equal(plan.requestTimeoutMs, 600000);
});

test('default dry-run and missing-key runs perform no network or output writes', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'tuki-google-dry-'));
  const outputDirectory = path.join(directory, 'output');
  let calls = 0;
  try {
    const options = { catalogue, outputDirectory, apiKey: undefined };
    const dependencies = {
      fetchImpl: async () => {
        calls++;
        throw new Error('unexpected request');
      },
    };
    const plan = await generateAudio(options, dependencies);
    assert.equal(plan.dryRun, true);
    assert.equal(plan.phraseKeys, 2);
    await assert.rejects(
      generateAudio({ ...options, generate: true, apiKey: '' }, dependencies),
      /GEMINI_API_KEY/,
    );
    assert.equal(calls, 0);
    await assert.rejects(access(outputDirectory), { code: 'ENOENT' });
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('real FFmpeg outputs resume without duplicate API calls, publish only complete manifests and detect tampering', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'tuki-google-resume-'));
  const outputDirectory = path.join(directory, 'audio');
  const options = {
    catalogue,
    outputDirectory,
    generate: true,
    apiKey: 'fixture-secret',
    maxNew: 1,
  };
  let calls = 0;
  const dependencies = {
    fetchImpl: async () => {
      calls++;
      return response();
    },
    sleepImpl: async () => {},
  };
  try {
    const first = await generateAudio(options, dependencies);
    assert.equal(first.complete, false);
    assert.equal(first.produced, 1);
    assert.equal(calls, 1);
    await assert.rejects(access(path.join(outputDirectory, 'manifest.json')), { code: 'ENOENT' });
    const partial = JSON.parse(
      await readFile(path.join(outputDirectory, 'manifest.partial.json'), 'utf8'),
    );
    assert.deepEqual(Object.keys(partial), ['bn:গরু']);
    assert.match(partial['bn:গরু'], /^google-[a-f0-9]{24}\.mp3$/);
    const firstMp3 = await readFile(path.join(outputDirectory, partial['bn:গরু']));
    assert.ok(firstMp3.length > 1000);
    const second = await generateAudio(options, dependencies);
    assert.equal(second.complete, true);
    assert.equal(second.reused, 1);
    assert.equal(calls, 2);
    const manifest = JSON.parse(
      await readFile(path.join(outputDirectory, 'manifest.json'), 'utf8'),
    );
    assert.deepEqual(
      Object.keys(manifest),
      catalogue.map((entry) => entry.key),
    );
    const third = await generateAudio(options, dependencies);
    assert.equal(third.produced, 0);
    assert.equal(third.reused, 2);
    assert.equal(calls, 2);
    const savedState = await readFile(path.join(outputDirectory, 'generation-state.json'), 'utf8');
    assert.ok(!savedState.includes('fixture-secret'));
    assert.equal(third.fullPackListeningApproved, false);
    await writeFile(path.join(outputDirectory, partial['bn:গরু']), 'altered media');
    await assert.rejects(generateAudio(options, dependencies), /missing or changed/);
    assert.equal(
      await readFile(path.join(outputDirectory, partial['bn:গরু']), 'utf8'),
      'altered media',
    );
    assert.equal(calls, 2);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('server cooldown survives restarts; a foreign folder and changed voice cannot be reused', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'tuki-google-cooldown-'));
  const options = {
    catalogue,
    outputDirectory: path.join(directory, 'audio'),
    generate: true,
    apiKey: 'fixture',
    maxNew: 1,
  };
  let calls = 0;
  const dependencies = {
    now: () => 1000000,
    fetchImpl: async () => {
      calls++;
      return new Response('', { status: 429, headers: { 'retry-after': '600' } });
    },
  };
  try {
    await assert.rejects(generateAudio(options, dependencies), RetryLaterError);
    await assert.rejects(generateAudio(options, dependencies), RetryLaterError);
    assert.equal(calls, 1);
    await assert.rejects(
      generateAudio({ ...options, voice: 'Kore' }, dependencies),
      /different catalogue or voice/,
    );
    const state = JSON.parse(
      await readFile(path.join(options.outputDirectory, 'generation-state.json'), 'utf8'),
    );
    assert.equal(state.retryAt, 1600000);
    const foreign = path.join(directory, 'existing');
    await writeFile(foreign, 'a file to preserve');
    await assert.rejects(
      generateAudio({ ...options, outputDirectory: directory }, dependencies),
      /nonempty/,
    );
    assert.equal(await readFile(foreign, 'utf8'), 'a file to preserve');
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
