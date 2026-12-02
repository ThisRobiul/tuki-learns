# Roadmap

This roadmap is a set of proposed next releases, not a promise of dates or completed functionality. `RELEASE_SCOPE.md` describes the current source; `QA.md` records checks actually performed.

## 0.2.0 — Audited source release

The current release retains the content library, eight educational activities, writing/drawing studios, local progress, parent controls and static/PWA build path introduced in 0.1.0. The 0.2.0 audit corrects content and narration, scoring and activity state, drawing/gallery safety, cross-tab progress handling, offline/audio behavior and navigation. See `AUDIT-0.2.0.md` for the changes and `QA.md` for executed checks and remaining limits. The historical record is preserved in `QA-v0.1.0.md`.

Account publication, live-host verification and final release packaging are separate release actions. They must be recorded when completed.

## Priority 1 — Review the learning and the real experience

| Work                             | Completion evidence                                                                                                                                                   |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Native Bangla content review     | A qualified reviewer checks all letter/sign names, examples, vowel signs, conjuncts, questions and story language; corrections and review date are recorded           |
| English early-literacy review    | Letter names, sounds, blending examples and a future reading sequence are reviewed for an explicitly chosen accent/curriculum approach                                |
| Narration review and replacement | A transcript/clip audit records mispronunciations; consented and licensed recordings replace unsuitable synthetic clips using cache-safe filenames                    |
| Real-device acceptance           | Documented Android/iOS, tablet, mouse and stylus checks for touch handling, Bengali shaping, storage pressure, offline behaviour and playback                         |
| Child/caregiver usability        | Supervised sessions across the three starting bands identify confusing labels, excessive card load and navigation problems; no unnecessary personal data is collected |
| Accessibility audit              | Keyboard-only, screen-reader, high text size, contrast and reduced-motion observations are recorded and defects fixed                                                 |

No new marketing claim of full curriculum coverage or educational effectiveness should precede the relevant evidence.

## Priority 2 — Expand actual learning depth

### Reviewed Bangla and lowercase handwriting

Add intentionally authored stroke paths for the chosen handwriting style, then obtain teacher review. Include permitted stroke-order variations rather than assuming there is one universal writing convention. Validate geometry, direction and coverage with realistic finger/stylus samples. Keep “practice aid” language and avoid diagnostic scoring.

### Stronger literacy sequence

Build a larger bank of word/letter tasks and original decodable stories. Explicitly separate letter naming, phonological awareness, phonics, spelling and comprehension. Introduce material in a reviewed sequence instead of unlocking it solely by age or accumulated stars.

### Item-level revisiting

Extend the activity-based progress model with carefully bounded per-item practice signals. Use these to suggest a small number of useful revisits; avoid punitive streaks, public comparisons or endless sessions. Version the schema and test import/migration from version 1 before shipping.

### More accurate world content

Add originally drawn or clearly licensed flower, bird and animal imagery. Real animal-sound identification requires actual licensed recordings and matching review, not spoken names labelled as animal calls. Add more practical maths examples and, where useful, manipulable clocks, equal-group/fraction models and measurement activities.

## Priority 3 — Durability and maintainability

| Work                             | Design requirement                                                                                                                            |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| IndexedDB storage adapter        | Preserve the existing progress contract, migration path and exportability; handle quotas and failed writes                                    |
| Further offline asset management | Extend current retry/status and versioned audio-cache handling with size estimates and real-device storage-pressure checks; preserve progress |
| Broader content validation       | Extend existing ID, answer, translation and audio-coverage checks as new material is added; keep the checks in the release gate               |
| Asset optimisation               | Measure bundle/cache size and low-end-device responsiveness; optimise based on evidence rather than adding libraries                          |
| Contributor workflow             | Review content/voice rights, keep a reproducible asset manifest and improve issue/PR triage                                                   |

## Later, only with a clear need

A teacher dashboard, classroom use, multi-device sync or caregiver accounts would change the current privacy model. Design authentication, permissions, consent, retention/deletion, backup recovery and conflict handling before implementing remote storage. Firebase/Supabase are possible implementation choices, not current integrations.

A curriculum-alignment claim requires a documented mapping and independent review. A learning-outcomes claim requires appropriate research; completion stars and enthusiastic feedback alone are not evidence.

## Release readiness for every subsequent version

- Keep published IDs stable or ship a tested migration.
- Resolve changed content/audio rights and preserve attribution.
- Run relevant type/content/engine checks and production build.
- Test the changed interaction in a browser and repeat only the device/offline checks that the change can affect.
- Update scope, changelog and QA evidence with concrete limits.
- Publish only the built source version that was reviewed; verify its deployment result.
