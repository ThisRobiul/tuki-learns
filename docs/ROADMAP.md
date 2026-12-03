# Roadmap

This roadmap describes proposed work, not promised dates. [Release scope](RELEASE_SCOPE.md) defines the current source; [QA](QA.md) records checks and publication actually completed.

## 0.3.0 — Vocabulary and voice update

The current source adds 164 bilingual entries in 12 categories, with names/facts in both languages, word search, category translation practice, explicit category/item deep links and a 24-target interactive body view. Seven real CC0 animal calls add recognizable sounds with recorded provenance. The existing 50 lessons, stories, eight games, studios and browser-local progress are retained.

A new neural production pipeline evaluates an Indian Bengali female IndicTiny model and English Kokoro `af_heart` as candidates. This candidate pack is not an approved or confirmed shipped voice replacement. The required catalogue contains 1,779 phrases. Recorded-first playback, an explicit device-voice choice and pitch-preserving slow recording playback support the update. Generated coverage, completed audio checks and any verified deployment are reported in QA, not inferred from this roadmap.

The earlier [0.2.0 audit](AUDIT-0.2.0.md) remains a historical record. Old test counts do not establish this release's results.

## Priority 1 — Review the new learning and voice experience

| Work                                | Completion evidence                                                                                                                                                                                                           |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bengali content review              | A qualified reviewer checks vocabulary names/facts as well as letters, signs, conjuncts, questions and stories; corrections and review date recorded.                                                                         |
| Bengali pronunciation/accent review | Listen to names, letter signs, mixed-script prompts and longer text. Record disputed words and corrections. Obtain Bangladesh-specific accent review or licensed local recordings if that is the chosen audience requirement. |
| English early-literacy review       | Verify letter names, sounds/blending and narration against an explicitly chosen accent and teaching sequence.                                                                                                                 |
| Audio acceptance                    | Reconcile catalogue, manifest and decoded files; test both language controls, interruption, slow playback and offline failure/retry. File counts and synthetic generation alone do not prove pronunciation quality.           |
| Real-device acceptance              | Record Android/iOS, low-end phone/tablet, touch/stylus, Bengali shaping, audio, storage pressure and offline-update results.                                                                                                  |
| Child/caregiver usability           | Supervised sessions across the three starting bands identify confusing controls, excessive card load and unsuitable wording.                                                                                                  |
| Accessibility review                | Keyboard, screen reader, large text, contrast and reduced-motion observations, including the explorer and body controls, with fixes recorded.                                                                                 |

Human recordings remain an option when supplied with clear consent/licensing and an approved script. They are not required to describe the current voices accurately: current neural voices remain synthetic. A claim of a native Bangladeshi teacher voice requires that specific source and review.

## Priority 2 — Deepen the content already available

### Accurate illustrations and useful sound activities

Replace shared emoji cues with original or properly licensed, identifiable animal, bird, plant and object illustrations. Review image/name matching before adding picture-only assessments. The seven real animal calls are a starting set; expand only with rights/provenance and sound identification review. Additional calls or sound games should have a clear learning purpose rather than an inflated activity count.

### Reviewed Bengali and lowercase handwriting

Create ordered paths for a chosen handwriting style and obtain educator review. Include legitimate stroke variations and test realistic finger/stylus samples. Keep the distinction between a practice aid and handwriting recognition or motor-skills assessment.

### A stronger literacy sequence

Expand original decodable reading and word/letter practice through a reviewed sequence. Separate letter naming, phonological awareness, phonics, spelling and comprehension. Whole-word narration is not a substitute for teaching isolated sounds precisely.

### More useful practice feedback

Current category matching and activity completion do not measure mastery of every entry. If per-word revisiting is added, keep signals small and understandable, avoid punitive streaks or public rankings, and version/test the progress migration before release. Preserve existing IDs and backup compatibility.

### Practical maths and world knowledge

Add carefully reviewed clocks, equal groups/fractions and measurement interactions where manipulating examples teaches more than another card. Broader science, nature and life-skills content should follow review, with sources for non-obvious claims.

## Priority 3 — Durability and maintainability

| Work                         | Design requirement                                                                                                                                                      |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Offline/storage reliability  | Measure download size, preparation/retry, update behaviour and eviction on constrained devices; preserve progress separately from caches.                               |
| Voice asset maintenance      | Keep the phrase catalogue reproducible, preserve model/output attribution, verify changed clips and prevent the legacy generator from silently replacing new narration. |
| Storage adapter improvements | Consider IndexedDB only with a migration and export/recovery path; handle quotas and failed writes.                                                                     |
| Content validation           | Retain ID, translation, answer, category and exact narration checks as content changes; avoid treating schema checks as educator approval.                              |
| Performance                  | Measure bundle, cache and interaction costs on low-end devices before adding dependencies.                                                                              |
| Release workflow             | Keep root documentation links working, preserve historical QA, record current test/build receipts, publish the tested source version and verify its deployed commit.    |

## Later, only with a clear need

Teacher dashboards, classroom accounts and multi-device sync would change the current browser-local privacy model. Design authentication, permissions, retention/deletion, backups and conflict handling before introducing remote storage. Firebase/Supabase remain possible future choices, not current integrations.

A curriculum-alignment claim requires a documented mapping and independent review. A learning-outcomes claim requires appropriate research; completion stars or positive comments alone are insufficient.

## Release checks for each next update

- Keep persisted IDs stable, or ship a tested migration.
- Preserve source/output rights, model licences and recording attribution.
- Run the relevant content/engine checks and a production build.
- Test changed interactions and the device/offline behaviours the change can affect.
- Update scope, changelog and current QA with actual results and material limits.
- Publish the reviewed source version and verify the deployment; do not report archive preparation as a successful push.
