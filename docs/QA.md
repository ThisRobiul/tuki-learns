# Tuki 0.3.0 — candidate verification

**Status on 3 December 2026: Google/Fola sample approved; full narration pack pending.** The user approved the pronunciation and delivery of a 31-second Google AI Studio sample using `gemini-3.8-flash-tts` and Fola. This is approval of that sample, not the complete catalogue or a completed public 0.3.0 deployment. Exact settings, transcript and acquisition status are in [VOICE_STATUS.md](VOICE_STATUS.md).

## Executed checks

- Full application test suite: **213 tests in 22 files passed** after the packed-recording loader and parent result-label correction.
- Packed-recording loader plus playback/integration/service-worker regression checks: **36 tests in 4 files passed** after that change. These overlap the previous suite; do not add the two counts.
- Standalone audio-asset tests: **11 passed**, covering exact recorded-word matching, license checks and lossless bundle integrity.
- TypeScript checking: passed after the packed-recording loader.
- ESLint: passed after the packed-recording loader and parent result-label correction.
- First production build: passed. It contained the historical **1,129 eSpeak clips** and seven new CC0 animal calls; it did not contain an approved replacement voice pack.
- Production dependency audit: **zero vulnerabilities reported** by npm audit --omit=dev --audit-level=moderate.
- The first preview build had offline version `1b7c78761cbf`, audio version `0e66a0b992cf`, 43 core assets and 23,573,605 bytes before generated offline wrappers.

Desktop browser interaction checks passed: home category navigation, global word search, cross-category search, heading focus, front/back/mouth views, wrong-answer preservation across Learn/Practice and UI-language changes, a real 5/6 result saved once, parent result display and retry route. The animal-call button produced no visible playback error; auditory quality was not assessed. See [browser evidence](qa-browser-0.3.0-evidence.json). Narrow-frame layout checks at **320 and 390 CSS pixels passed** on the updated build: no horizontal overflow, menu open/close/focus, home/category navigation, and the Hand body hotspot. Both frames had a 15-pixel scrollbar (content widths305 and375). These are real iframe CSS viewport checks, not physical phone or touch-hardware tests. A narrow browser viewport is not a physical phone or touchscreen test. The Playwright acceptance suite has not been executed in this managed session.

## Voice quality and coverage

The requested catalogue contains **1,779 normalized keys: 905 Bengali and 874 English**. A candidate Indic Tiny TTS / Kokoro generation completed signal, duration, MP3-decoding, coverage and hash checks (39,048,516 MP3 bytes; 4,723.08 decoded seconds). It remains outside public/audio and is **not approved for publication**. These checks detect technical failures; they cannot establish correct Bengali pronunciation or human-like delivery.

Whisper-small diagnostics are inconclusive for Bengali: the recognizer even returned another script for a known human Bengali recording. Do not use those results to rank pronunciation quality. Candidate sources/settings and limitations are in [VOICE-0.3.0.md](VOICE-0.3.0.md).

The preferred Bengali voice is now the user-approved Google/Fola sample. The web UI generated it successfully, but its file has not been transferred into the repository: automated transfer from the player’s `data:audio` source was blocked by browser security. Manual download and transfer are required before file-level verification. No Google narration has been integrated into the app.

Exact, licensed human word recordings remain an alternative, with source-specific attribution and ShareAlike terms retained. They cover word names only, not arbitrary original teaching sentences. No sentence will be silently replaced with a shorter word recording. The full historical candidate report is preserved losslessly in [audio-quality-0.3.0.full.json.gz](reports/audio-quality-0.3.0.full.json.gz); its compact summary records the archive hashes.

## Publication status

The connected GitHub account can update **ThisRobiul/tuki-learns**. At the last read, main remained at `d6108314acca616411ba5abf3fa55b1be7da10b8`, the existing 0.2.0 release. Its existing CI and Pages workflows reported success. A draft development branch is separate from a live release; only a verified final commit, successful Pages deployment and live smoke check establish a 0.3.0 publication.

## Historical verification

- [0.2.0 verification](QA-v0.2.0.md)
- [0.1.0 verification](QA-v0.1.0.md)

Final release steps still required: acquire the accepted Google sample and produce/review the complete narration pack; import and provenance verification; final manifest coverage check; pack playback/offline checks; full tests/lint/build on final assets; current browser screenshots; deployment verification.

Latest source verification on **3 December 2026**: after restoring the exact staged source and running `npm ci`, all **213 Vitest tests in 22 files**, **11 Node asset tests**, ESLint, TypeScript and the production build passed again. That build has offline version `f532b3888b35`, audio version `0e66a0b992cf`, main bundle `index-lMhxUYSB.js` (SHA-256 `9fa7efa326207183e169b0df4d154f3c5f2b57beee13019cfe6fe8077156af85`), 43 core assets and 23,575,445 bytes. It still contains historical narration. These checks precede the subsequent documentation-only voice-status update; no Google audio was published by this build.
