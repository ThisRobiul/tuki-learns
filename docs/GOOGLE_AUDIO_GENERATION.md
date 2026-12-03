# Google বাংলা কণ্ঠ: অডিও তৈরির কাজ

Updated: 3 December 2026.

The owner listened to a **31-second Bengali sample in Google AI Studio** and approved its pronunciation and tone. The observed model was `gemini-3.8-flash-tts`; the voice was **Fola**. AI Studio's **Get code** export also identified `prebuilt_voice_config.voice_name = "Fola"`. A subsequent authorized read-only `GET /v1beta/voices?search=Fola&page_size=20` returned the exact prebuilt voice **`en-us-fola`**, display name **Fola**. That verified catalogue identifier is the generator's default. The catalogue's `en-US` primary-language label is metadata; the approved sample was spoken in Bengali. This approval selects the voice and style; it does not mean every app recording has been generated or reviewed.

`scripts/generate-google-audio.mjs` prepares the app's complete phrase catalogue for this voice. It **defaults to a local dry-run**. The implementation has contract tests and real FFmpeg encode/decode tests using synthetic fixtures. An authenticated Google API smoke run is still required; no successful live API batch is claimed.

## Why a separate generator

Each phrase is generated independently, preserving its original `bn:…` or `en:…` lookup key. The generator does not split a long recording at guessed silence boundaries. This prevents a child tapping one word and hearing a neighbouring word or part of a sentence.

The approved Bengali style is stored in `STYLES.bn` in the script. It asks for natural Bangladeshi Bengali, a patient adult teacher's tone, clear pronunciation, short pauses between isolated words and ordinary sentence intonation. The English style uses the same voice identifier with English pronunciation; English recordings still need their own listening check.

The script uses Google's currently documented **Interactions REST API**. Its transcript goes in `input[].content[].text`; delivery instructions go in a separate `speech_metadata` annotation. The instructions are not added to the spoken transcript. This matters because AI Studio's observed legacy `generateContent` code export did not include the visible style instructions.

The request is sent only to `https://generativelanguage.googleapis.com/v1beta/interactions`, with redirects disabled. `store: false` requests stateless operation. This does not override Google's separate data-use terms for the selected account and tier.

## Requirements

- Node.js 22.18 or later, as required by this repository.
- FFmpeg and FFprobe available on the local path.
- An authorized Google project/key with access to this model and voice.
- A separate local staging directory. The generator refuses to write inside `public`.

The public application receives completed audio assets only. **Never put a Google API key in source code, the browser app, a committed `.env` file, a URL, screenshots, or chat.** The script reads `GEMINI_API_KEY` from its local environment and sends it only in the API header. It does not save the key or log raw Google error bodies.

Google currently lists a free tier for this model, but available quota and billing depend on the selected project. Check the project's current settings before requesting a batch. `--max-new` limits new clips per invocation; it is **not a spending cap**, and retries can create additional requests. This repository does not enable billing, create keys, or authorize paid requests.

## 1. Export and check the catalogue without a key

From the repository directory:

```bash
node scripts/export-audio-catalogue.mjs /tmp/tuki-audio-catalogue.json
node scripts/generate-google-audio.mjs --catalogue /tmp/tuki-audio-catalogue.json
```

The current catalogue contains **1,779 unique phrase keys: 905 Bengali and 874 English**. A dry-run prints counts, the configuration fingerprint, and one example request. It performs no network requests and creates no output directory.

Optional `--language bn` or `--language en` selects one language. Keep the same language scope when resuming a staging directory. To produce one complete deployment pack, use the default `all` scope throughout.

The exact-key map in `scripts/reviewed-spoken-overrides.json` contains **46 reviewed spoken forms** (23 Bengali, 23 English). It covers combining vowel signs, letter and conjunct questions, arithmetic symbols and the 14 earlier blank exercises. For example, `ক + ে = ?` becomes a question about adding এ-কার, and `১২ ÷ ৩ = কত?` becomes “বারোকে তিন দিয়ে ভাগ করলে কত হয়?”. These forms preserve each question's meaning without speaking its answer. Visible exercise blanks become “ফাঁকা ঘর” or “blank”; letter-gap exercises explicitly separate the letter names. Original app lookup keys and displayed text are unchanged. The same reviewed map is included in the manual recording text pack.

These transcript adjustments are recorded alongside the original key and text. A catalogue entry may include an explicitly reviewed `spokenText` override, but its key must still match the original normalized text exactly. Duplicate or mismatched keys are rejected.

## 2. Configure a key privately and generate one clip

Set `GEMINI_API_KEY` using your local secret manager or private environment setup. For a local Bash session, a hidden prompt avoids putting the key in shell history:

```bash
read -r -s -p 'Google API key: ' tuki_google_key
export GEMINI_API_KEY="$tuki_google_key"
unset tuki_google_key
```

After checking the selected project's access, quota and any applicable cost:

```bash
node scripts/generate-google-audio.mjs \
  --catalogue /tmp/tuki-audio-catalogue.json \
  --generate \
  --output /tmp/tuki-google-audio \
  --max-new 1 \
  --retries 0
```

The default model is `gemini-3.8-flash-tts`; the verified voice identifier is `en-us-fola` (display name **Fola**). No other voice or provider is silently substituted. `--voice` is available only for a deliberate change; it changes the build fingerprint and requires a separate staging directory.

The first authenticated clip must be listened to before scaling the run. The newer REST request format follows official documentation, but a contract test cannot establish access in a particular Google account or guarantee that the generated voice matches the approved browser sample.

`--retries 0` ensures this smoke run makes only one generation request. The default retry allowance remains two when the flag is omitted. A deliberately longer request can use `--request-timeout-ms 600000`; the default is 120000 ms and the maximum is ten minutes. Increasing the timeout does not raise Google's token limits or the generator's ten-minute audio-duration guard.

## 3. Resume the batch

After the authorized smoke run and voice review, the same command resumes completed work. Increase `--max-new` deliberately to the number of new clips allowed in that invocation. For example:

```bash
node scripts/generate-google-audio.mjs \
  --catalogue /tmp/tuki-audio-catalogue.json \
  --generate \
  --output /tmp/tuki-google-audio \
  --max-new 25 \
  --interval-ms 20000
```

The script makes sequential requests, spaces new clip requests by the configured interval, and allows two retries by default for 429 or transient server errors (`--retries 0` disables retries; the supported range is 0–3). It honours `Retry-After`. A pause longer than 60 seconds, or an exhausted retry allowance, is recorded in the checkpoint; the run stops and refuses to resume before that time. It does not change accounts, keys or services to evade a quota.

A network timeout has an ambiguous billing outcome, so it stops without automatically repeating the request. Completed files remain reusable. If a process stops after writing audio but before committing its checkpoint, it preserves those files and asks for inspection; it never overwrites them or silently makes another paid request for them.

The complete configuration and catalogue determine a fingerprint. A resume verifies saved audio hashes and refuses changed files, an unrelated nonempty directory, or a different voice/catalogue configuration.

## 4. Inspect the outputs

| Output                   | Purpose                                                                               |
| ------------------------ | ------------------------------------------------------------------------------------- |
| `google-<hash>.wav`      | Original generated WAV, or a lossless WAV wrapper around returned PCM                 |
| `google-<hash>.mp3`      | 24 kHz mono, 64 kbps MP3 for the app                                                  |
| `generation-state.json`  | Exact key/text/transcript, media hashes, audio measurements and completion checkpoint |
| `generation-report.json` | Coverage and run totals; full-pack listening approval remains false                   |
| `manifest.partial.json`  | Verified clips completed so far; not a complete release manifest                      |
| `manifest.json`          | Created only when every phrase in the selected catalogue is verified                  |

Unary WAV is requested by default. `--format pcm` requests 24 kHz mono signed 16-bit little-endian PCM, which is wrapped in WAV without changing the samples. The generator validates the response structure, base64, WAV chunks, sample rate, channels, duration, silence and substantial clipping. FFmpeg must successfully encode and decode every MP3. These checks detect broken assets; they cannot certify pronunciation or teaching quality.

Before release, listen to representative words and sentences from every category, tricky Bengali clusters, alphabet and blank exercises, and English words. Check that the displayed word and recorded transcript agree, including mixed-language prompts. Verify the complete catalogue count and test playback in the application. Sample approval is not a claim that every generated phrase was listened to.

## 5. Pack reviewed audio for static deployment

Once all required recordings are complete and reviewed:

```bash
node scripts/pack-audio.mjs \
  --manifest /tmp/tuki-google-audio/manifest.json \
  --audio-dir /tmp/tuki-google-audio \
  --output /tmp/tuki-google-audio-packed
```

The packer retains the original MP3 bytes and verifies every slice. Its output is a candidate for the normal release process. This generator does not install it into `public/audio`, commit it, publish it, or merge a release automatically.

After use, clear the key from the local session:

```bash
unset GEMINI_API_KEY
```

## Tests and source references

The existing `npm run test:audio-assets` command includes `scripts/tests/generate-google-audio.node-test.mjs`. Its fixtures exercise the real REST shape, metadata/transcript separation, WAV and PCM validation, Retry-After, resumability, tamper detection and real FFmpeg encoding. Tests make no live Google calls and require no API key.

Official sources, checked 3 December 2026:

- [Google speech generation: request shape, styles and output formats](https://aistudio.google.com/docs/speech-generation)
- [Gemini 3.8 Flash TTS model](https://aistudio.google.com/docs/models/gemini-3.8-flash-tts)
- [Interactions API and stateless requests](https://aistudio.google.com/docs/interactions-overview)
- [Current pricing](https://aistudio.google.com/docs/pricing#gemini-3.8-flash-tts)
- [Project rate limits](https://aistudio.google.com/docs/rate-limits)

The live AI Studio UI and Get code export established the selected **Fola** voice. The static documentation's curated voice list did not contain that display name, so the identifier was verified with the authorized read-only voice catalogue. The sanitized result is recorded in [google-voice-metadata-2026-12-03.json](google-voice-metadata-2026-12-03.json). It contains no credential or project identifier. Current [Google API key documentation](https://aistudio.google.com/docs/api-key) describes newer authorization keys; the ordinary `x-goog-api-key` header successfully authenticated this metadata request.
