# Tuki 0.3 voice production and review

> **3 December 2026: Google AI Studio / Fola sample approved; full pack pending.** The user listened to a 31-second sample from `gemini-3.8-flash-tts` with the Fola voice and approved its pronunciation and delivery. The complete audio pack has not been acquired or integrated. The local Indic Tiny TTS / Kokoro batch remains held for comparison and technical evaluation, without approval or replacement of the live audio. See [the current voice status](VOICE_STATUS.md) for the exact sample, style, approval scope and file-transfer blocker.

## Historical local candidate — held

The separately staged local Tuki 0.3 candidate generates replacement speech waveforms ahead of time with two neural speech models; it has not replaced the app’s eSpeak files. It must not be described as a verified improvement in Bengali pronunciation or naturalness before a listening review. The browser downloads ordinary MP3 files; it does not run a speech model, contact a paid voice API, or need an API key.

- **বাংলা:** Indic Tiny TTS, female reading voice, speed `0.96`, deterministic seed `42`, 24 kHz. This model was trained on **Indian Bengali** from AI4Bharat Rasa. It is not a verified Bangladeshi (`bn-BD`) narrator and must not be described as a human voice recording.
- **English:** Kokoro-82M v1.0, `af_heart`, American English, speed `0.94`, 24 kHz. The neural model produces the sound. Its build-time English phonemizer uses eSpeak-NG to turn text into phonemes; eSpeak does **not** generate the shipped speech waveform.
- **Mixed questions:** An English question can contain a Bengali word, such as “Which letter starts আম?”. The generator reads each script with its respective voice. Mathematical operators and standalone Bengali vowel signs are expanded to spoken names. Exercise underscores are read as “blank” or “ফাঁকা ঘর”, and spaced letter sequences remain individual letters. The app's original text lookup key stays unchanged.

The output uses mono MP3 at 64 kbps / 24 kHz. Constant gain balances the voices while preserving pitch and speech dynamics; a short boundary fade and a small amount of silence prevent abrupt starts. The player can change playback speed separately.

**This historical batch has not received listening approval.** The separate Google/Fola sample approval does not apply to it. Automated signal checks and limited speech recognition are useful diagnostics, not a claim that every word, accent or teaching pronunciation is correct. The available execution environment cannot listen to the audio. In particular, Whisper-small's Bengali results were inconclusive: it sometimes returned another script or garbled text. These results are recorded as a limitation, not converted into a passing score. English body-part and welcome sample sentences were recognized verbatim by the same recognizer without transcript hints.

## Sources, versions and permissions

The complete machine-readable registry is [`scripts/neural-audio-sources.json`](../scripts/neural-audio-sources.json). Downloaded files are checked with SHA-256 before inference. Model weights stay outside the website and repository.

| Component                                | Pinned source                                                                                                                                            | License / credit                                                                                                                                                                                                                                                              |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bengali acoustic model and runtime       | [sulabhkatiyar/indic-tiny-tts-bengali](https://huggingface.co/sulabhkatiyar/indic-tiny-tts-bengali), revision `4fa9ed90ce079ced3180b8bf20d3bad0fab8f738` | Acoustic weights **CC BY 4.0**; Python code **MIT**. Credit Sulabh Katiyar. [Exact license](https://huggingface.co/sulabhkatiyar/indic-tiny-tts-bengali/blob/4fa9ed90ce079ced3180b8bf20d3bad0fab8f738/LICENSE.md).                                                            |
| Bengali training source                  | [AI4Bharat Rasa](https://huggingface.co/datasets/ai4bharat/Rasa)                                                                                         | **CC BY 4.0**. Praveen Srinivasa Varadhan, Ashwin Sankar, Giri Raju and Mitesh M. Khapra; _Rasa: Building Expressive Speech Synthesis Systems for Indian Languages in Low-resource Settings_, INTERSPEECH 2024. Tuki does not redistribute or download the gated raw dataset. |
| Bengali neural vocoder                   | [charactr/vocos-mel-24khz](https://huggingface.co/charactr/vocos-mel-24khz), revision `0feb3fdd929bcd6649e0e7c5a688cf7dd012ef21`                         | **MIT**. The model's license records LibriTTS as the vocoder training source, **CC BY 4.0**.                                                                                                                                                                                  |
| English model                            | [hexgrad/Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), v1.0                                                                                    | **Apache 2.0**. Kokoro credits the StyleTTS 2 / iSTFTNet architecture and identifies its training-source permissions.                                                                                                                                                         |
| English ONNX files and runtime           | [thewh1teagle/kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx), runtime `0.6.1`, model-files release `v1.1` containing `kokoro-v1.0.onnx`       | Runtime **MIT**; converted Kokoro model **Apache 2.0**. File hashes are pinned in the registry.                                                                                                                                                                               |
| Kokoro upstream dataset acknowledgements | [Koniwa tnc](https://github.com/koniwa/koniwa); [SIWIS](https://datashare.ed.ac.uk/handle/10283/2353)                                                    | Kokoro's model card credits these under **CC BY 3.0** and **CC BY 4.0**, respectively.                                                                                                                                                                                        |

Original Tuki teaching text and the generated narration are shared under CC BY 4.0 with these upstream acknowledgements. Generation is a transformation into new speech, with level adjustment, short boundary fades and MP3 encoding. This attribution does not imply endorsement by model or dataset authors.

No copyrighted YouTube soundtrack, private voice endpoint or voice clone was used. Separately supplied animal calls have their own per-file CC0 source records; they are genuine recordings, not generated imitation calls.

## Regenerate the narration

Normal `npm run build` does **not** regenerate audio. An approved release can include finished MP3 assets so a deployment does not need a machine-learning runtime. The historical candidate pack remains staged separately and unapproved. The preferred Google/Fola sample is documented in `VOICE_STATUS.md`; this local-model generator does not reproduce that Google voice.

For a deliberate audio rebuild, use Python 3.12, Node 22.18 or newer, and `ffmpeg` on `PATH`. The following commands are for macOS/Linux; on Windows, use the equivalent virtual-environment Python path or WSL.

```sh
python3 -m venv /tmp/tuki-voice-env
/tmp/tuki-voice-env/bin/python -m pip install -r scripts/requirements-neural-audio.txt
/tmp/tuki-voice-env/bin/python scripts/generate-neural-audio.py --prepare-models /tmp/tuki-models
node scripts/export-audio-catalogue.mjs /tmp/tuki-catalogue.json
/tmp/tuki-voice-env/bin/python scripts/generate-neural-audio.py \
  --catalogue /tmp/tuki-catalogue.json \
  --models /tmp/tuki-models \
  --output /tmp/tuki-generated-audio \
  --workers 2 --threads 2
```

The model preparation step downloads only public, ungated model files from the pinned Hugging Face revision and the Kokoro ONNX release. It requires no account, token or cloud spending. Allow roughly 450 MB for the two model packages, plus the Python environment and generated audio. Use a durable folder instead of `/tmp` if the downloaded models should survive a reboot.

Review the staged output before replacing `public/audio`. The generator itself publishes its new manifest only after every requested entry succeeds. Preserve the complete `quality-report.json` as review evidence, using a compact summary plus a lossless gzip archive for a large report; include only `manifest.json`, `build-info.json`, and the MP3 files in the deployed audio directory. The hidden `.neural-build` directory is a resumable build cache, not a web asset, and should remain outside the published app.

A rerun uses the saved per-clip hash and metadata to reuse intact files. Changed text, spoken override or source/settings fingerprint creates a different filename. New filenames ensure browsers cannot confuse old eSpeak assets with the neural replacement. If synthesis or verification fails, the command exits visibly and leaves the prior manifest untouched.

## What the automatic checks establish

Every generated clip is checked for finite audio samples, non-silence, broad text-length/duration bounds and clipping. Every encoded MP3 is decoded again to check that it contains valid audio and retained its expected sample length. The final manifest must contain exactly the requested normalized phrase keys.

These checks detect blank files, broken encodes, gross truncation and missing catalogue entries. They do not prove that a word was pronounced correctly. A neural model can produce audible but incorrect speech; review teaching-critical letter names, vowel signs, uncommon words and mixed-script questions with a fluent adult before presenting the voice as independently approved.

`docs/reports/audio-quality-0.3.0.json` retains summary metadata, coverage and diagnostics. The adjacent `audio-quality-0.3.0.full.json.gz` preserves the complete original report, including each lookup key, spoken segments, model, voice, duration, peak, RMS, gain, file hash and generation time. The gzip archive uses timestamp zero; its compressed and original SHA-256 hashes are recorded in the summary and [VOICE_STATUS.md](VOICE_STATUS.md). The staged candidate's `build-info.json` records its engine and source registry. The 31-entry regression fixture in `scripts/audio-smoke-catalogue.json` exercises isolated letters, digits, short words, the longest Bengali catalogue phrase and mixed-script/vowel-sign prompts. All 31 entries passed signal, clipping, duration and MP3 decoding checks in this build (64.94 seconds of audio). A separate targeted run of the 16 shortest English catalogue words passed the same checks (14.23 seconds of audio). Repeat it with the same generation command, `--catalogue scripts/audio-smoke-catalogue.json`, and a separate temporary output directory. This fixture is build-time verification, so normal browser tests do not download model weights.

The build must not silently fill a failed neural clip with eSpeak. Any unsupported phrase requires an explicit, reviewable pronunciation override or a source-text correction, followed by regeneration.

## Stage human recordings with exact-word overrides

`scripts/import-recorded-audio.mjs` imports already acquired local recordings into a **new candidate directory**. It performs no network requests and does not change `public/audio/manifest.json`. Its input is a source acquisition manifest with `items` containing the curriculum `itemId`, `categoryId`, `language`, `text`, exact `sourceWord`, source page and file URLs, author, license and license URL, local original/MP3 paths, both SHA-256 values, source verification status, and audio format/duration metadata. Commons items also require the original file SHA-1, source page revision ID and permanent revision URL. The full source manifest should record the mapped vocabulary file SHA-256 and repository commit; a checkpoint without those fields is explicitly recorded as such.

```sh
node scripts/import-recorded-audio.mjs \
  --recordings /path/yahya-manifest.json \
  --recordings /path/other-exact-manifest.json \
  --catalogue /tmp/tuki-catalogue.json \
  --vocabulary src/content/vocabulary.ts \
  --output /tmp/tuki-human-recording-candidate
```

The importer needs `ffmpeg` and `ffprobe` on `PATH`. It verifies original and encoded hashes, checks Commons revision identities, decodes every MP3 and compares its format and duration to the source metadata. It accepts **CC0 1.0, CC BY 4.0 and CC BY-SA 4.0** with matching license URLs, preserving each recording's own license and credit. It rejects silent, broken, over-range, oversized or metadata-mismatched files. Already encoded MP3 bytes are copied unchanged; the importer applies no trimming, gain, pitch or speed change.

The output contains content-hashed `recorded-<language>-<hash>.mp3` files, `recording-overrides.json` and `recording-credits.json`. A recording of `গরু` may serve exact catalogue aliases `bn:গরু` and `bn:গরু।`; it cannot replace the sentence `bn:গরু ঘাস খায়।`. Unicode-equivalent spellings are accepted, but different words are rejected. When manifests provide alternative recordings for the same exact word, the first manifest wins and skipped alternatives remain in the report.

Source and signal verification do not imply a listening review: `humanListeningApproved` is false unless a supplied review explicitly sets it true. The importer reports acquisition errors rather than disguising an incomplete collection as full coverage. A failed import leaves no candidate output directory; an existing destination is never replaced.

Preserve `recording-credits.json` with any later deployment using the recordings. Display `attribution` when supplied, retain `author`, link the source and license, and state encoding changes. A requested attribution can differ from a contributor's account name. Optional source HTML is evidence only and must not be inserted into the page as markup. **CC BY-SA recordings retain their share-alike terms**; the surrounding app's CC BY 4.0 text license does not replace those terms. Commons source versions are identified by page revision and original file SHA-1, not a fabricated Git revision.

## Pack approved audio for static hosting

`scripts/pack-audio.mjs` performs a lossless storage transformation of an existing flat `key → MP3 filename` manifest. It does not synthesize, encode or approve a voice. Keep source attribution, model provenance and quality reports as separate files.

```sh
node scripts/pack-audio.mjs \
  --manifest /path/staged-audio/manifest.json \
  --audio-dir /path/staged-audio \
  --output /tmp/tuki-packed-audio \
  --pack-size 1048576
```

The command creates approximately 1 MiB binary bundles named `pack-<18 lowercase hexadecimal characters>.bin`, a packed `manifest.json`, and `pack-info.json`. Each manifest value has the shape `{ "file": "pack-0123456789abcdefab.bin", "offset": 0, "length": 1234 }`; the filename's hash is calculated from the actual bundle bytes. A complete MP3 remains contiguous within one bundle. A clip larger than the target size gets its own bundle; clips or byte ranges above the runtime's 8 MiB limit are rejected.

Identical MP3s share one byte range even when multiple source filenames or phrase keys refer to them. Every phrase key is retained, and every resulting slice is compared byte-for-byte to its original, both in memory and after writing to disk. Unsafe filenames, escaping symlinks, empty files, invalid offsets and missing sources fail visibly. Publication to the new output directory happens by an atomic rename after validation; an existing output directory is never overwritten. This lowers physical download/upload counts without changing the sound.

The held neural candidate demonstrates the storage pipeline: **1,779 exact phrase keys in 39 bundles, 39,048,516 total audio bytes, largest bundle 1,045,940 bytes**. This is a storage result, not acceptance of the Bengali voice. The app player accepts both legacy MP3 filenames and the packed object format.

Run the focused tooling checks with:

```sh
node --test scripts/tests/*.node-test.mjs
```

The tests cover duplicate references, byte preservation, source traversal, symlink escapes, offset bounds, the 8 MiB clip limit, existing-output protection, exact word matching, license mismatches, and rejection of altered or unverified source recordings. The rejection tests do not download models or require an audio service.

## Current technical evidence

The initial five Bengali sample texts were generated for both available voices. On this execution machine, a two-thread Bengali run loaded in about 0.33 seconds; the 2.20-second cow sample took 0.14 seconds to synthesize. A two-thread English `af_heart` run generated a 2.09-second cow sample in 1.07 seconds and a 4.53-second welcome sample in 2.05 seconds. These are measured sample times, not a guarantee for other hardware or long stories.

The release catalogue requested **1,779 phrases: 905 Bengali and 874 English**. The definitive completed counts, total duration, bytes and checks appear in `docs/reports/audio-quality-0.3.0.json`; do not infer completion from these requested counts alone.
