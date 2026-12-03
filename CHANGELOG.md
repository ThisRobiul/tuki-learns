# Changelog

All material source-release changes are recorded here. Dates identify prepared source releases, not proof of a live deployment.

## 0.3.0 — 2026-12-02

### Added

- Add 164 bilingual vocabulary entries across 12 categories: animals, birds, aquatic life, insects, body, fruits, vegetables, plants, vehicles, everyday objects, family and professions. Every entry has names and a short fact in both languages.
- Add the vocabulary explorer, search across its word library, category/item deep links, translation practice by category and 24 interactive body targets.
- Add seven actual CC0 animal-call recordings with individual source credits and core offline caching.
- Record user approval on 3 December 2026 of a 31-second Google AI Studio / Fola sample using `gemini-3.8-flash-tts`. The full replacement pack remains pending acquisition, review and integration. Preserve the earlier IndicTiny / Kokoro candidate tooling and technical evidence as held, unapproved work. The required catalogue expands to 1,779 phrases: 905 Bengali and 874 English.
- Store the complete historical 1,779-entry candidate quality report losslessly in a deterministic gzip archive, with a compact JSON summary and compressed/original SHA-256 hashes.
- Add vocabulary integrity checks for IDs, translations, category inventory, body targets and exact narration coverage.

### Changed

- Prefer bundled recordings by default; expose device speech as an explicit choice. Preserve pitch when slowing recorded playback.
- Retain all existing curriculum IDs and the progress schema; category practice uses its own stable completion IDs.
- Restore project guides from the misplaced `.github/docs/` location to root `docs/`, and update upgrade/publication instructions for the existing `ThisRobiul/tuki-learns` repository.

### Clarified

- The library has 50 lessons with 410 cards, plus 164 vocabulary entries: 574 combined cards/entries, not 574 lessons. Existing 151 lesson questions, four stories, two rhymes, 18 comprehension questions and eight games remain distinct counts.
- New voices are synthetic. No human narration, Bangladeshi-accent certification or independent teacher/native-speaker approval is claimed. Catalogue coverage, generated-file checks and listening review are separate evidence.
- When replacement recordings are accepted and included in the release, their changed bytes change the audio cache; prepare offline audio again after that update. Progress JSON and artwork PNG backups remain separate.
- `docs/QA.md` records final build, test, audio and publication evidence. Historical 0.2.0 results do not establish 0.3.0 readiness, and a prepared source update does not establish a successful GitHub push or Pages deployment.

See `docs/VOCABULARY-0.3.0.md`, `docs/VOICE-0.3.0.md` and `docs/RELEASE_SCOPE.md` for the inventories, provenance and boundaries.

## 0.2.0 — 2026-12-02

### Fixed

- Preserve quiz attempts while reviewing cards or rereading a story; make answer/next/completion transitions atomic.
- Correct Bengali cough guidance, fragmented narration, equal-group division wording, an English rhyme clue and introductory phonics wording. Preserve all published curriculum IDs.
- Regenerate the affected narration and new spelling clues: 1,129 bundled synthetic clips, 163 newly generated and 93 obsolete files removed.
- Preserve game progress when changing interface language, require actual playback for listening credit, and add semantic clues to ambiguous word blanks.
- Record memory play as participation, remove its automatic mismatch timer, and keep revealed cards readable.
- Merge progress/gallery writes with fresh local state, serialize supported writers with Web Locks, recover failed saves without discarding another tab’s work, and protect the final profile.
- Protect unsaved artwork during navigation, stale image loads, pointer cancellation and asynchronous saves. Never evict a saved picture silently when the six-slot gallery fills.
- Correct the uppercase K stroke junction, normalize trace sampling, reject excessive loops, and repair writing history/eraser behavior.
- Handle partial audio requests, cache quota errors, audio-cache reuse, failed worker preparation and speech-engine fallback races.
- Improve narrow/short-screen layouts, text sizes, key color contrast, menu keyboard focus, picture descriptions, gallery focus outlines and certificate font loading.

### Clarified

- Progress backup restore previews its replacement scope; restoring online voices needs a separate unchecked choice. Artwork remains a separate shared-browser gallery.
- Memory records migrate to unscored participation; historical memory-derived star totals may decrease while completion records remain.
- Updated source, deployment, architecture, curriculum and scope documentation. The historical 0.1.0 QA record is preserved separately.
- This is a revised downloadable source/website release; no new public deployment is implied.

See `docs/AUDIT-0.2.0.md` for findings and `docs/QA.md` for executed checks and limits.

## 0.1.0 — 2026-12-02

### Added

- Bangla-first React/TypeScript application with English navigation and three starting age/learning bands.
- Fifty authored lessons, 410 learning cards, 151 lesson questions and six original bilingual story/rhyme items with comprehension checks.
- Eight educational game activities backed by reusable question, memory and matching engines.
- Guided stroke geometry for 26 English capitals and ten English digits; sample/free practice for Bangla, lowercase English and Bangla numbers.
- Drawing/colouring studio with three original templates, guided steps, tools, history, local gallery and PNG export.
- Device-local progress, multiple profiles, quiet rewards, parent controls, active-use tracking, backup/restore and print support.
- Centralized speech with local-device preference and included synthetic fallback audio; sound/voice/speed controls and optional offline audio download.
- PWA/offline build tooling, update handling, original brand/icon assets and locally hosted Noto fonts.
- Content/engine tests, repository documentation, CI and GitHub Pages workflow definitions.

### Clarified

- The release is supplementary learning content, not a complete school syllabus or a validated educational assessment.
- Automatic stroke validation applies to the supported English capital/digit guides. Bangla and lowercase-English practice is not scored by that engine.
- Synthetic speech is not professional narration or independent pronunciation approval; phonics is introductory.
- There is no claim of broad device testing, legal compliance certification, trademark clearance or completed account publication.

Actual executed checks and release limitations are recorded in `docs/QA.md`; feature boundaries are in `docs/RELEASE_SCOPE.md`.
