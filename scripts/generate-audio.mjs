// Optional asset build, not needed to run or deploy the app.
// Install @echogarden/espeak-ng-emscripten@0.3.5 separately and set TUKI_ESPEAK_MODULE,
// or install it locally without saving to the production package manifest.
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { lessons, stories } from '../src/content/curriculum.ts';
import { getGameAudioPhrases } from '../src/features/games/engine.ts';
import { studioAudioPhrases } from '../src/features/studio/audioPhrases.ts';
const modulePath = process.env.TUKI_ESPEAK_MODULE ?? '@echogarden/espeak-ng-emscripten';
const createModule = (await import(modulePath)).default;
const mod = await createModule();
const speaker = new mod.eSpeakNGWorker();
speaker.rate = 140;
speaker.pitch = 54;
speaker.range = 45;
const normalize = (text) => text.normalize('NFC').replace(/\s+/g, ' ').trim();
const entries = new Map();
function add(text, language) {
  if (typeof text !== 'string' || !text.trim()) return;
  const normalized = normalize(text);
  entries.set(`${language}:${normalized}`, { text: normalized, language });
}
for (const l of lessons) {
  for (const c of l.cards) {
    add(c.spoken ?? `${c.front}। ${c.back}`, l.subject === 'english' ? 'en' : 'bn');
    add(c.spokenEn ?? c.spoken ?? c.back, l.subject === 'bangla' ? 'bn' : 'en');
  }
  for (const q of l.quiz) {
    add(q.prompt.bn, 'bn');
    add(q.prompt.en, 'en');
    if (q.audio) add(q.audio, /\p{Script=Bengali}/u.test(q.audio) ? 'bn' : 'en');
  }
}
for (const s of stories) {
  for (const p of s.paragraphs) {
    add(p.bn, 'bn');
    add(p.en, 'en');
  }
  for (const q of s.questions) {
    add(q.prompt.bn, 'bn');
    add(q.prompt.en, 'en');
  }
}
for (const entry of [...getGameAudioPhrases(), ...studioAudioPhrases])
  add(entry.text, entry.language);
for (const [bn, en] of [
  ['দারুণ! ঠিক হয়েছে।', 'Lovely! You got it.'],
  ['আরেকবার চেষ্টা করে দেখি।', 'Let’s try another one.'],
  ['হ্যালো বন্ধু! চলো, একসঙ্গে শিখি।', 'Hello, little friend! Let’s learn together.'],
]) {
  add(bn, 'bn');
  add(en, 'en');
}
const output = new URL('../public/audio/', import.meta.url);
await mkdir(output, { recursive: true });
const manifest = {};
const jobs = [];
let synthesized = 0;
for (const [key, { text, language }] of entries) {
  const id = createHash('sha256').update(key).digest('hex').slice(0, 18);
  manifest[key] = `${id}.mp3`;
  const out = new URL(`${id}.mp3`, output);
  if (existsSync(out)) continue;
  speaker.set_voice('', language === 'bn' ? 'bn' : 'en-us', 2, 0, 0);
  const chunks = [];
  speaker.synthesize(text, (samples) => {
    chunks.push(Buffer.from(samples.buffer, samples.byteOffset, samples.byteLength));
    return 0;
  });
  const pcm = Buffer.concat(chunks);
  if (pcm.length < 500) throw new Error(`Empty synthesis for ${key}`);
  jobs.push({ out, pcm });
  synthesized++;
}
let done = 0;
async function worker() {
  while (jobs.length) {
    const job = jobs.pop();
    await new Promise((resolve, reject) => {
      const ff = spawn(
        'ffmpeg',
        [
          '-loglevel',
          'error',
          '-f',
          's16le',
          '-ar',
          String(speaker.samplerate),
          '-ac',
          '1',
          '-i',
          'pipe:0',
          '-codec:a',
          'libmp3lame',
          '-b:a',
          '48k',
          '-ar',
          '22050',
          '-y',
          job.out.pathname,
        ],
        { stdio: ['pipe', 'ignore', 'pipe'] },
      );
      let error = '';
      ff.stderr.on('data', (x) => (error += x));
      ff.on('error', reject);
      ff.on('close', (code) => (code === 0 ? resolve() : reject(new Error(error))));
      ff.stdin.end(job.pcm);
    });
    done++;
    if (done % 150 === 0) console.log(`Encoded ${done}/${synthesized}`);
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
await writeFile(new URL('manifest.json', output), JSON.stringify(manifest));
await writeFile(
  new URL('build-info.json', output),
  JSON.stringify(
    {
      tool: 'eSpeak-NG / @echogarden/espeak-ng-emscripten',
      version: '0.3.5',
      voiceLanguages: ['bn', 'en-us'],
      voiceGender: 2,
      rateWordsPerMinute: 140,
      pitch: 54,
      pitchRange: 45,
      output: 'MP3 mono 22050 Hz 48 kbps',
      clips: entries.size,
      builtAt: new Date().toISOString(),
      license:
        'Original text and generated audio: CC BY 4.0. Build-time GPL synthesis engine is not included.',
      quality: 'Synthetic fallback, not human narration; independent pronunciation review pending.',
    },
    null,
    2,
  ),
);
console.log(
  JSON.stringify({ clips: entries.size, newClips: synthesized, output: output.pathname }),
);
