# Tuki 0.2.0 — QA and release verification

**Report date:** 2 December 2026, Asia/Dhaka  
**Version:** 0.2.0  
**Baseline:** the user-supplied 0.1.0 source archive  
**Scope:** automated source checks and focused interactions with the local production preview during the 0.2.0 audit

## Current assessment

The final automated gates after the dialog-focus change passed: **184 Vitest tests in 19 files, ESLint, TypeScript and the Vite production/offline build**. Focused production-browser checks verified the corrected quiz scoring, memory interaction, parent results, drawing persistence/export, Bengali certificate rendering, responsive layouts and canceled-Back history behavior described below.

This is an evidence record for the checked source and local preview. It does not claim independent human acceptance, educational effectiveness, a complete accessibility audit, or physical-device compatibility. The source and website archives passed the packaging checks below; the completed browser rechecks and their precise coverage limits are recorded separately. No new public 0.2.0 deployment is verified by this record.

The historical [0.1.0 QA record](QA-v0.1.0.md) is preserved separately. Its **66 tests across 6 files**, build hashes, archive results and earlier browser observations are baseline evidence, not current-release results. The current audit changes are described in [AUDIT-0.2.0.md](AUDIT-0.2.0.md); implemented features and boundaries are in [RELEASE_SCOPE.md](RELEASE_SCOPE.md).

## Executed automated checks

| Check                               | Observed result                                      | Meaning and boundary                                                                                                     |
| ----------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Vitest source/content/logic suite   | **184 passed, 0 failed, 0 pending; 19 files passed** | Covers the assertions in the files listed below. These are not 184 browser acceptance scenarios.                         |
| ESLint                              | **Passed**                                           | Final configured lint gate passed after the dialog-focus change.                                                         |
| TypeScript                          | **Passed**                                           | Final configured project type check passed.                                                                              |
| Production build                    | **Passed**                                           | TypeScript, Vite and offline asset generation completed. Measured output appears below.                                  |
| All-dependency `npm audit`          | **0 known vulnerabilities reported**                 | Advisory result at audit time; not proof that all possible vulnerabilities are absent.                                   |
| Bundled audio decoding              | **1,129 of 1,129 MP3 files passed ffmpeg decoding**  | Establishes decodability, not naturalness or teacher-approved pronunciation.                                             |
| Audio manifest/catalogue validation | **Exact coverage of 1,129 entries**                  | Current required phrases and referenced files match; no missing or unreferenced current catalogue entries were reported. |
| Playwright acceptance suite         | **8 tests collected and type-checked; not executed** | Browser execution of this suite remains unverified. Focused computer-use observations below are separate evidence.       |

The final Vitest JSON records `success: true`, 184 passed assertions and 19 passed file results. Its 51 suite count includes nested `describe` groups; **19 is the test-file count**.

### Executed test files

| File                                           | Tests | Result |
| ---------------------------------------------- | ----: | ------ |
| `src/content/curriculum.test.ts`               |    15 | Passed |
| `src/core/navigation.test.ts`                  |     2 | Passed |
| `src/core/progress.test.ts`                    |     5 | Passed |
| `src/core/progressController.test.ts`          |    12 | Passed |
| `src/core/pwaLifecycle.test.ts`                |    12 | Passed |
| `src/core/routeHistory.test.ts`                |    13 | Passed |
| `src/features/games/engine.test.ts`            |    18 | Passed |
| `src/features/games/rounds.test.ts`            |    10 | Passed |
| `src/features/learning/LearningPages.test.ts`  |     4 | Passed |
| `src/features/learning/quizState.test.ts`      |     5 | Passed |
| `src/features/parent/activity-results.test.ts` |     5 | Passed |
| `src/features/parent/backup.test.ts`           |     2 | Passed |
| `src/features/parent/profile-actions.test.ts`  |     3 | Passed |
| `src/features/studio/studio-audit.test.ts`     |    28 | Passed |
| `src/features/studio/studio-progress.test.ts`  |    10 | Passed |
| `src/features/studio/tracing.test.ts`          |    15 | Passed |
| `tests/audio-recovery.test.ts`                 |     4 | Passed |
| `tests/integration-logic.test.ts`              |     9 | Passed |
| `tests/service-worker.test.ts`                 |    12 | Passed |

The added coverage includes failed-save recovery across tabs, a throwing state updater, final-profile deletion races, memory and matching transitions, genuine listening playback eligibility, quiz-state preservation, parent result classification and import consent, gallery/pointer/history races, service-worker cache/range failures, update lifecycle, and deferred route history. Module-level simulations complement browser observations; they do not replace device testing.

## Focused production-browser observations

These checks were performed through the supported computer-use browser against production-preview builds during the audit. Each observation has a defined scope; this record does not imply that every feature was exercised on every final artifact.

| Scenario                       | Observed result                                                                                                                                                | Scope of the evidence                                                                                                                                                                                              |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| English quiz review and return | A wrong **B** answer was retained after opening review cards and returning to the quiz. The finished English result was **2/3**, not a reset perfect score.    | Verifies the concrete first-attempt preservation flow, with separate logic tests for related state transitions.                                                                                                    |
| Memory mismatch                | Two mismatched cards remained visible until the child chose to continue. Completion was recorded as **unscored participation/practice**.                       | No luck-dependent memory accuracy or first-try ability claim.                                                                                                                                                      |
| Parent results                 | Activity filters were exercised and completed activities were visible in the parent dashboard.                                                                 | No claim of a full longitudinal or multi-caregiver analytics validation.                                                                                                                                           |
| Drawing save/export/reopen     | A yellow flower picture was saved, downloaded as an **800 × 600 PNG**, reloaded and reopened from the gallery.                                                 | Demonstrates this browser-local persistence/export sequence, not cross-device sync or indefinite storage retention.                                                                                                |
| Bengali certificate            | A **1,600 × 1,100** certificate was generated and inspected; Bengali text used correctly joined glyphs in the exported image.                                  | One actual export was inspected; this is not a comprehensive typography/accessibility audit.                                                                                                                       |
| Canceled browser Back          | Dirty drawing → Back restored **`#/drawing`**. After confirming leave, Back reached **games**, and another Back reached **home**.                              | The earlier history entry remained available. This reproduces the original history-corruption defect and verifies the corrected ordinary sequence.                                                                 |
| Narrow page layouts            | At **320 px**, home, writing and drawing each reported document `clientWidth = scrollWidth = 305` (15 px scrollbar). At **390 px**, home reported `375 = 375`. | No whole-page horizontal overflow in these observations. Writing’s letter strip and drawing’s tool strip intentionally scroll horizontally. These are managed-browser viewport checks, not physical-phone testing. |
| Tablet game layout             | A game at **768 px** width showed no horizontal overflow.                                                                                                      | One tablet-width activity observation, not exhaustive route coverage.                                                                                                                                              |
| Mobile drawer keyboard flow    | Focus remained within the open drawer; Escape closed it and returned focus to the trigger. The final short-screen check is recorded below.                     | Covers the observed drawer interaction; it is not a complete keyboard or screen-reader audit.                                                                                                                      |
| Stored audio counter           | **1,129 / 1,129** stored clips were reported and the count persisted after reload.                                                                             | Ordinary reload retention passed; the separate actual-update retention check below also passed.                                                                                                                    |

### Cache exercise with the preview server stopped

The managed preview server was actually stopped. The cached home reloaded, the lazy-loaded writing activity opened with **K**, and games/listening content loaded. A saved audio clip played successfully and enabled the listening answer choices.

**The network itself was not forced offline.** This was a server-stopped cache exercise, not a complete disconnected-network test. It does not establish every browser's offline fallback behavior, storage-eviction recovery, PWA install behavior, or first-visit availability without a network.

### Final browser rechecks

| Recheck                                     | Observed result                                                                                                                                                                          | Coverage limit                                                                                                                                             |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| StudioDialog delete cancellation            | **Passed:** Gallery → Delete flower → Keep returned keyboard focus to the exact **Delete flower** button.                                                                                | This concrete cancel-and-return flow was observed.                                                                                                         |
| StudioDialog gallery opening                | **Passed:** Open saved flower returned keyboard focus to **My pictures**.                                                                                                                | This concrete close/open flow was observed.                                                                                                                |
| Shared Modal focus fix                      | The shared Modal received the same focus-return code correction.                                                                                                                         | **No distinct browser retest of shared Modal was performed.** The two StudioDialog observations do not establish that separate component’s browser result. |
| Final short viewport at **390 × 390**       | **Passed:** in the drawer, Shift+Tab reached the visible bottom **Settings** control with its focus ring; Escape closed the drawer.                                                      | A short-screen keyboard observation, not physical-device or screen-reader testing.                                                                         |
| Audio retention after the final core update | **Passed:** the actual **Update now** UI was used; after returning to Settings through the parent gate, **1,129 / 1,129** clips were still cached. No audio recache control was clicked. | Verifies retention for this core update and browser session; it does not establish indefinite storage durability.                                          |

A final **390 px mobile screenshot** and a **desktop screenshot** were captured. These supplement the observed interaction and width checks; they are not a substitute for testing other devices or assistive technology.

## Audio and content evidence

The content inventory remains **50 lessons, 410 cards, 151 lesson questions, 4 stories, 2 rhymes and 18 comprehension questions**, with **8 game activities**. Corrections revised material and behavior rather than claiming an expanded complete school syllabus.

The audio catalogue now contains **1,129 bundled synthetic clips**. Relative to the supplied 0.1.0 catalogue, **163 new clips were generated and 93 obsolete clips removed**; the audit includes **91 changed content narration phrases**. The complete catalogue passed manifest coverage and MP3 decoding checks.

The fallback voices are synthetic, not human narration. Successful synthesis, decoding and playback do not establish correct pronunciation for every Bengali or English phrase. Independent native-language and teacher listening review remains unperformed. Remote device speech is optional and defaults off; backup restore requires explicit consent before enabling an imported online-voice preference.

## Final measured build

The following values were read from the final build metrics after the focus fix. They measure the production directory, **not ZIP size, download speed, runtime memory, or a phone-performance benchmark**.

| Measurement                                |          Value |
| ------------------------------------------ | -------------: |
| Production files                           |      **1,166** |
| Production bytes                           | **23,224,936** |
| MP3 files                                  |      **1,129** |
| MP3 bytes                                  | **21,525,919** |
| Core precache assets                       |         **33** |
| Main JavaScript chunk                      |  **483.01 kB** |
| Main JavaScript gzip size reported by Vite |  **136.46 kB** |

- **Core build identifier:** `33990ac00a44`
- **Audio catalogue/cache identifier:** `0e66a0b992cf`

Core and audio versions are separate. The final core-update audio-retention check passed through the actual update UI, with all 1,129 cached clips retained without recaching, as recorded above. Packaging must use the verified output and record any later build change rather than retain stale measurements.

## Semantics and feature boundaries

- **Quiz and scored game results** describe first-attempt answers; assisted/listening-reveal cases do not become first-attempt credit merely because a later choice is correct.
- **Memory** is participation practice. Legacy numeric memory results are normalized to this meaning; an old ratio-based memory star total can decrease when corrected.
- **Guided writing** counts validated strokes after retries, not first-attempt accuracy. The 36 guides cover uppercase English A–Z and English digits 0–9. Bengali, lowercase English and Bengali digits remain unscored visual/free practice.
- **Drawing** is practice. The local gallery holds up to six pictures and requires explicit deletion when full. It is shared within this browser, not a separately authenticated private gallery per child.
- **Persistence** is local to the browser. Storage failures, site-data removal and eviction can affect progress or pictures. Profiles and the parent gate do not establish authenticated child/adult identities.
- **History protection** is verified for the ordinary indexed route sequence above. Older unindexed same-document entries without native positions use a conservative new branch that can truncate forward history. Rapid overlapping native Back/Forward actions remain a timing-validation limit.

## Not executed or not established

The current evidence does **not** include:

- Physical Android/iOS phone or tablet acceptance, real finger/stylus drawing, pressure input, or low-end-device performance.
- Home-screen/native PWA installation and launch on physical devices.
- Cross-browser acceptance or a complete screen-reader, keyboard, contrast and WCAG conformance audit.
- Independent teacher/native-language pronunciation approval, child/caregiver usability sessions or educational-outcome validation.
- Full network-disconnected coverage, long-term cache/storage retention or storage-eviction recovery on real devices.
- Execution of the eight Playwright acceptance tests or GitHub-hosted CI/Pages workflows in the user's account.
- Verification of a new public 0.2.0 URL or custom domain.

## Packaging and publication state

| Deliverable                                                          | Status at this edit                                                                                                      |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Audited source and local production output                           | Prepared; automated gates and observations recorded above                                                                |
| Final source ZIP                                                     | **Verified:** `Tuki-v0.2.0-source.zip`, 1,263 file entries under `tuki-learns/`                                          |
| Final website ZIP                                                    | **Verified:** `Tuki-v0.2.0-website.zip`, 1,166 production files plus a Bengali readme                                    |
| Archive CRC, duplicate/path, required-file and audio-manifest checks | **Passed for both 0.2.0 archives**, including all 1,129 audio entries                                                    |
| Final archive SHA-256 checksums                                      | **Generated and verified:** `Tuki-v0.2.0-SHA256SUMS.txt` covers both archives, standalone guides/reports and screenshots |
| New public deployment/live URL verification                          | **Not established by this QA record**                                                                                    |

The source includes code, original assets, tests, current documentation and GitHub workflow definitions. Dependencies, build output, credentials/environment files, private runtime metadata, the viewport-review harness and test-user backups are excluded from the source archive. The website archive contains the complete measured `dist/` and its readme. Package versions, safe paths, required files, exact audio-manifest coverage and ZIP CRCs were checked. Standalone report/guide links were adjusted to the delivered filenames or identify documents within the source ZIP.

A portable machine-readable record is included at [verification.json](verification.json). The checksum file supplied alongside the release is the authoritative record for the final downloaded files. The historical 0.1.0 archive checks remain in their own report and are not reused as 0.2.0 evidence.
