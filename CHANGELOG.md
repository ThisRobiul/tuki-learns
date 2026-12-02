# Changelog

All material source-release changes are recorded here. Dates identify prepared source releases, not proof of a live deployment.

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
