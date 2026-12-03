# Voice status — 3 December 2026

**The user approved the 31-second Google AI Studio / Fola sample. The complete narration pack has not yet been acquired or integrated into Tuki.** This is a draft source checkpoint, not a completed 0.3.0 audio release.

## Accepted sample

| Field | Observed value |
| --- | --- |
| Review date | 3 December 2026 (Asia/Dhaka) |
| Service | Google AI Studio, speech generation |
| UI model name | Gemini 3.8 Flash TTS |
| Model identifier | `gemini-3.8-flash-tts` |
| Voice | `Fola` |
| UI voice description | Clear and friendly., Medium pitch |
| Player duration | 31 seconds |
| User feedback | “উচ্চারণ সুন্দর - ভালো লেগেছে এই রকম ভয়েস রাখতে পারো” |
| Scope of approval | This generated sample's pronunciation and voice character |
| Requested style | Natural Bangladeshi Bengali, warm patient adult teacher, normal rhythm, short word pauses, no singing |

The web interface generated the sample successfully while showing **No API key selected**. This does not establish API access, quota, pricing or reproducibility of a full batch. The sample uses a synthetic voice; user acceptance does not make it a human recording or independent teacher certification.

### Exact transcript entered

```text
এসো বন্ধু! আজ আমরা পশু, পাখি আর শরীরের কয়েকটি অঙ্গ চিনব। গরু। হাঁস। দোয়েল। কাঠবিড়ালি। চোখ। কান। হাত। কবজি। চোখ দিয়ে আমরা দেখি। কান দিয়ে আমরা শুনি। দোয়েল আমাদের জাতীয় পাখি। এবার তুমি বলো, তোমার প্রিয় পাখির নাম কী?
```

### Exact style instruction entered

```text
Speak in natural Bangladeshi Bengali (bn-BD), like a warm, patient adult teacher. Use clear, accurate standard Bengali pronunciation and a gentle conversational rhythm. Say each isolated word clearly with a short pause; read sentences with natural intonation. Use a normal, unforced human tone. Do not sing, exaggerate, spell out letters, or add any words.
```

These settings record the successful trial. Future generated clips still need checks for exact text, correct pronunciation, missing or added words, truncated endings and consistent voice quality. A Bengali sample does not approve English clips or all 1,779 narration keys.

## Acquisition and integration status

The generated sample exists in the Google AI Studio player, but its audio file has not been transferred into this repository. Automated transfer from the player's `data:audio` source was blocked by browser security; the next step is a manual download and transfer of the generated audio. No audio file hash or exact decoded duration is recorded until the file is acquired. No API key is stored in the app, repository or chat.

After acquisition, record the original audio file and hash, preserve these model/voice/transcript settings, prepare the required catalogue clips, review teaching-critical pronunciations, and verify final manifest coverage and playback. The child's app will use stored audio assets; the current implementation does not call a Google voice API at runtime.

## Historical candidates and current app

- The earlier **Indic Tiny TTS / Kokoro** batch contains 1,779 technically checked phrase keys, but remains held outside `public/audio` and is **not an approved replacement pack**. Its signal and coverage evidence does not apply to the Google sample.
- The current app still contains the **1,129 historical eSpeak narration files** and seven added CC0 animal calls. The Google sample is **not yet in the app**.
- Licensed human word recordings remain an alternative source with their own exact-word coverage and attribution. They do not supply the complete teaching-sentence catalogue.
- No YouTube soundtrack was imported. No complete 0.3.0 public release or full-catalogue listening approval is claimed.

## Historical evidence archive

The [compact candidate report](reports/audio-quality-0.3.0.json) retains build metadata, coverage and diagnostics. Its complete original JSON, including all 1,779 per-clip entries, is preserved byte-for-byte as [audio-quality-0.3.0.full.json.gz](reports/audio-quality-0.3.0.full.json.gz), compressed with gzip timestamp zero.

- Compressed size: **258,704 bytes**
- Compressed SHA-256: `fd04b0a600590ffa7bf12196690633152fbca9f50bca93d88e839bf8a4dce652`
- Original JSON size: **2,225,679 bytes**
- Original JSON SHA-256: `db779b04ad0d72306854aab31d421b0e5616b2d1d40797ae4680ae3361baef68`

Decompressing the archive reproduces the original report exactly. These hashes identify historical technical evidence, not Google/Fola audio.

## Related records

- [বাংলা নমুনা ও শোনার সিদ্ধান্ত](GOOGLE_VOICE_REVIEW_BN.md)
- [Voice production and prior candidate details](VOICE-0.3.0.md)
- [QA and release status](QA.md)
- [Official Google speech-generation documentation](https://ai.google.dev/gemini-api/docs/speech-generation)
