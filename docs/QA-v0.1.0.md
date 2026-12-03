# Tuki 0.1.0 — verification and release audit

**Report date:** 2 December 2026, Asia/Dhaka  
**Release:** 0.1.0  
**Scope:** the prepared source and local development/production-preview work in this release session

## Release assessment

The source has passed the executed TypeScript, lint, unit/integration-logic and production-build checks listed below. Targeted desktop browser interactions were also observed through the supported computer-use browser surface. This is a functional first source release with known coverage limits.

**There is no verified public deployment or created GitHub repository in this session.** The attempted Sites registration returned HTTP 400, and the subsequent Site list was empty. GitHub Pages workflow files and a deployment guide are included, but neither a workflow definition nor an expected URL is proof of publication. Source and website archives were subsequently created and verified; the final packaging checks are recorded below. No live URL is implied.

These checks were performed by the development agent and automated tools. **No independent human QA, teacher signoff, child-usability study, legal certification or comprehensive device-compatibility approval is claimed.**

## Inventory checked from current files

| Item                                         |                               Current inventory |
| -------------------------------------------- | ----------------------------------------------: |
| Authored lessons                             |                                              50 |
| Learning cards                               |                                             410 |
| Lesson questions                             |                                             151 |
| Original bilingual stories                   |                                               4 |
| Original bilingual rhymes                    |                                               2 |
| Story/rhyme comprehension questions          |                                              18 |
| Educational game activities                  |                                               8 |
| Ordered stroke guides                        |                  36: A–Z and English digits 0–9 |
| Synthetic fallback audio manifest entries    |                                           1,059 |
| Unique MP3 files referenced by that manifest |                                           1,059 |
| Executed Vitest tests                        |                          66 across 6 test files |
| Authored Playwright acceptance tests         | 8; collected/type-checked, not browser-executed |

The content counts were read from `src/content/curriculum.ts`. Audio counts were checked against `public/audio/manifest.json` and existing referenced files. The generated audio metadata identifies eSpeak-NG via `@echogarden/espeak-ng-emscripten` 0.3.5, Bengali/US-English voices, a synthesis rate of 140 words per minute, and mono 22,050 Hz / 48 kbps MP3 output. This is synthetic fallback audio, not human narration.

The final measured production output, after the writing-result wording correction and distribution-licence inclusion, contains **1,094 files totalling 21,512,701 bytes** (about 21.5 MB), including **19,904,224 bytes** of referenced audio. The generated service-worker build identifier is `498b3ff57283`, with **31 core precache assets** and **1,059 audio clips**. Core/non-audio content is approximately **1.61 MB**. The main JavaScript chunk is **469.78 kB**, with a reported gzip size of **131.82 kB**.

The font-path correction removed **710,276 bytes** of duplicate font copies, while retaining local font assets. These are build/file measurements, not a network-load benchmark or ZIP size. The final total includes generated service-worker/fallback files; the offline script’s earlier intermediate byte total is not substituted for that final directory measurement.

## Executed automated checks

| Check                                            | Observed result                                    | What the result establishes                                                                                  |
| ------------------------------------------------ | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Vitest source/content/logic suite (`npm test`)   | **Passed: 66 tests, 6 files**                      | The covered deterministic content, engine, state and integration-logic conditions passed in this environment |
| TypeScript (`npm run typecheck`)                 | **Passed**                                         | The configured project type checks completed successfully                                                    |
| ESLint (`npm run lint`)                          | **Passed**                                         | The configured lint rules completed successfully                                                             |
| Production build (`npm run build`)               | **Passed**                                         | Type-checking, Vite build and offline asset generation completed                                             |
| Production dependency audit                      | **0 vulnerabilities reported**                     | The production dependency audit returned no known vulnerability findings at the time of this check           |
| All-dependency audit                             | **0 vulnerabilities reported**                     | The full dependency audit returned no known vulnerability findings at the time of this check                 |
| Playwright test collection and TypeScript checks | **8 tests authored/collected; type checks passed** | The acceptance suite can be discovered and is type-valid; this does not establish browser execution success  |
| GitHub YAML parsing                              | **6 YAML files parsed**                            | Workflow and issue-form files are syntactically parseable; GitHub-hosted execution was not performed         |

Dependency audit results are time-bound advisory lookups. They do not establish the absence of all vulnerabilities, replace application threat review or certify the project's privacy/security posture.

### The six executed test files

| File                                          | Main coverage                                                                                                                                                                                                                |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/content/curriculum.test.ts`              | Unique stable IDs; subject/level coverage; answer bounds/choice uniqueness; Bangla/English inventories; 0–100 coverage; independent arithmetic checks; weekdays/planet count; bilingual stories and language-clean narration |
| `src/core/progress.test.ts`                   | Replay/reward semantics; unscored creative activities; backup validation/bounds; profile isolation; local calendar dates                                                                                                     |
| `src/features/games/engine.test.ts`           | Generated question validity, arithmetic/spelling/pattern rules, matching sizes, language mapping, deterministic shuffle, audio catalogue coverage and first-attempt/assisted-response rules                                  |
| `src/features/studio/tracing.test.ts`         | Stroke geometry, coverage/direction/length conditions and drawing-helper behaviour covered by the suite                                                                                                                      |
| `src/features/studio/studio-progress.test.ts` | Studio completion IDs and persistence-compatible progress contracts                                                                                                                                                          |
| `tests/integration-logic.test.ts`             | Actual game-to-backup boundaries, hostile/malformed state input, audio fallback/retry and remote-voice preference, direct-route level restrictions and safe unknown routes                                                   |

The integration-logic suite exercises module boundaries without launching an interactive browser. It should not be described as a completed full-app browser regression.

## Targeted browser observations

The supported computer-use browser was used for actual interactions during development and production-preview work. The observations below include earlier development-build checks and production-preview checks; they are **not a claim that every listed scenario was rerun on a single final packaged commit**. They also do not amount to human-operated acceptance testing.

| Flow                       | Observed behaviour                                                                                                                                                                                           | Limit of this observation                                                                                                                                       |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Learning home and hero     | Desktop home, navigation and original hero artwork rendered and were inspected                                                                                                                               | No mobile-viewport or cross-browser acceptance is inferred                                                                                                      |
| Age selection              | Starting age/learning selection was exercised                                                                                                                                                                | Does not prove a pedagogically validated placement system                                                                                                       |
| Bangla vowel quiz          | A wrong answer followed by a correct retry did not produce perfect first-attempt credit; the completed result was **2/3**, saved as **2 stars**, and survived reload                                         | One concrete quiz/persistence scenario, not every question and profile combination                                                                              |
| Mathematics game           | A six-round mathematics activity was completed through the UI                                                                                                                                                | Does not prove all generated cases visually; arithmetic generation has separate unit coverage                                                                   |
| English A tracing          | A reversed stroke was rejected; the three correctly ordered strokes completed the letter, recorded as **3/3 validated strokes**                                                                              | This count includes accepted retries; it is **not** 3/3 correct first attempts. No claim that all 36 guides were manually drawn or checked on a physical stylus |
| Drawing studio             | Colour fill, undo, redo and a shape operation were exercised                                                                                                                                                 | Does not cover all tools/templates at all canvas sizes                                                                                                          |
| Artwork persistence/export | Artwork was saved in the local gallery, reopened after reload and a PNG download was observed                                                                                                                | No cross-device sync or long-term storage-durability claim                                                                                                      |
| Parent gate                | An incorrect gate answer was denied and the correct answer opened the protected area                                                                                                                         | This is a convenience gate, not secure authentication or age verification                                                                                       |
| Daily limit setting        | The displayed daily limit was changed from **20 minutes to 5 minutes**, and **5 minutes** remained after the observed production update                                                                      | Does not prove every timing/break/enforcement edge case                                                                                                         |
| Production service worker  | The production preview reached service-worker readiness                                                                                                                                                      | Readiness alone is not a disconnected offline-start test                                                                                                        |
| Production update          | The “new version” banner’s Update action loaded the new production build; **4 activities, 9 stars and the 5-minute daily limit** remained                                                                    | One observed update/persistence path, not every migration or interrupted-update case                                                                            |
| Parent activity results    | The revised list displayed drawing practice with **2 attempts**, A with **3/3 validated strokes**, the maths game with **6/6**, and vowels with **2/3**                                                      | Result meanings differ by feature; the writing count is not first-attempt accuracy                                                                              |
| Progress backup export     | The backup button produced an actual `progress-backup.json` download. The **1,834-byte file parsed successfully** with schema version **1**, **1 profile**, **4 completions** and a **5-minute daily limit** | Confirms actual export and JSON contents; it is not a completed UI restore/import acceptance test                                                               |
| Language switching         | English navigation was selected and then changed back to Bangla successfully                                                                                                                                 | Does not establish review of every translated string or voice                                                                                                   |
| Updated fonts/layout       | Local fonts were visually inspected after the production update and rendered correctly in the inspected desktop view                                                                                         | No mobile, cross-browser or full typography/accessibility audit is inferred                                                                                     |
| Recent error-log review    | A bounded review of recent browser error entries found no app-origin error; extension-origin errors were separated                                                                                           | Not an exhaustive log capture or proof that no app error can occur                                                                                              |

Desktop screenshots of the inspected UI are included at [learning home](screenshots/desktop.jpg), [English interface](screenshots/english.jpg), [writing board](screenshots/writing.jpg) [drawing studio](screenshots/drawing.jpg) and [parent dashboard](screenshots/parent.jpg). They show default/sample state and are not evidence of a public deployment or mobile acceptance.

## Audio caching: initial failure and recovery

The production offline-audio download initially reported **1,052 of 1,059** clips cached, with **7 transient failures**. One explicit retry through the app's own interface subsequently reported **1,059 of 1,059** clips cached. No application-source change was needed for this observed recovery.

This verifies the observed bulk-download progress/retry path and its final reported completion for that tested production build. The cache check preceded the later production update; versioned audio caches are replaced on activation, so the earlier completion is not a claim that the new build retained all cached clips. A repeat full-audio download after that update was not recorded. It does **not** establish that every clip has correct pronunciation, that every browser can play every clip, or that a cold start succeeds with the network disconnected.

The full audio catalogue remains synthetic. Language-clean transcripts and manifest coverage have automated checks, but no independent native-speaker/teacher listening review has been performed. Whole-word English examples must not be advertised as professionally recorded isolated phonemes.

## Playwright acceptance suite: prepared, not executed

`tests/e2e/app.spec.ts` contains eight acceptance tests. `playwright.config.ts` configures Chromium, a production preview server, downloads, service workers and failure artifacts. The suite was type-checked and collected, but **the Playwright browser run was not performed** in this managed environment. Browser interaction here was required to use the supported computer-use surface.

Therefore this release must not be described as “8 E2E tests passed.” The correct description is **“8 Playwright acceptance tests prepared; browser execution pending.”** The optional GitHub Actions browser job also has not run in the user's account.

In an authorized local/CI environment, a maintainer can install the configured browser and run:

```bash
npm ci
npx playwright install chromium
npm run test:e2e
```

The configuration starts a production build/preview itself. Record the actual result, browser version and source commit after running it; update this report only from observed output.

## Explicitly unverified

The following were **not completed** in this session and are not marked passed:

- Reloading or cold-starting the application with the network actually disconnected after caching.
- A separate narrow/mobile viewport acceptance pass, including the proposed 390 px checks. The supported browser controls did not provide a successful viewport change, so desktop observations are not relabelled as mobile tests.
- Physical Android or iOS device testing, including browser-specific speech behaviour.
- Real touchscreen/stylus accuracy, pressure handling, palm rejection or low-powered-device performance.
- Native/home-screen PWA installation and launch on Android or iOS.
- Independent teacher review of Bangla examples, stroke order, phonics or pronunciation.
- Independent human QA or supervised usability sessions with children/caregivers.
- A complete screen-reader/keyboard/contrast audit or WCAG conformance certification.
- Full cross-browser testing, storage-eviction recovery, long-session memory measurements or formal performance benchmarks.
- Running the authored Playwright suite or GitHub-hosted CI/Pages workflows.
- Public hosting, a created `ThisRobiul/tuki-learns` repository, custom-domain DNS or HTTPS/domain verification.

These are material release limits. A successful build, cached-audio counter or screenshot does not replace the corresponding missing check.

## Feature boundaries relevant to acceptance

**Writing:** the 36 authored guides cover uppercase English A–Z and English digits 0–9. A guided-writing result counts validated strokes after any retries; it is not a first-attempt accuracy score. Bengali letters, lowercase English and Bengali digits offer visual samples/free practice and are deliberately unscored. The engine is a geometric practice aid, not universal handwriting recognition or a professional motor-skills assessment.

**Curriculum:** 50 lessons are a useful supplementary library, not a complete 3–9 school syllabus. English phonics is introductory. A story or quiz completion indicates activity participation and responses, not certified mastery.

**Audio:** 1,059 bundled synthetic clips provide a fallback when suitable local device speech is unavailable. Professional child-friendly recording, accent selection and teacher pronunciation approval remain future work. Remote device speech is optional and defaults off.

**Games:** there are eight playable activities. Real animal-sound recordings, a general jigsaw system and a complete crossword engine are not claimed.

**Persistence/privacy:** progress and artwork are browser-local and can be lost if site data is cleared or storage fails. Separate child profiles are not separately authenticated accounts. The parent gate does not establish adult identity. No legal compliance certification is claimed.

## Distribution licence notices

The ready-build output now retains notices through these source assets, copied into `dist/licenses/` by the production build:

| Included source asset                | Notice coverage                                                  |
| ------------------------------------ | ---------------------------------------------------------------- |
| `public/licenses/APP-MIT.txt`        | Application MIT licence                                          |
| `public/licenses/LUCIDE.txt`         | Exact installed Lucide/Feather notice                            |
| `public/licenses/REACT-NOTICES.txt`  | Exact installed React, React DOM and scheduler MIT notices       |
| `public/licenses/CONTENT-LICENSE.md` | Original content/art/audio licensing and asset provenance record |

The local Noto notice remains alongside the font assets. The distribution-notice inclusion is reflected in the final 1,094-file measurement and 31 core precache assets above. These copies preserve declared licences; their presence is not an independent legal audit or trademark clearance.

## Publication and delivery state

| Item                                    | State at this report                                                                                                      |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Source, assets and production build     | Prepared and checked as described above                                                                                   |
| Internal development/production preview | Used for the targeted browser observations                                                                                |
| Sites registration                      | Failed with HTTP 400; later Site list empty                                                                               |
| Public Site URL                         | **Not available / not verified**                                                                                          |
| User's GitHub repository                | **Not created in this session**                                                                                           |
| GitHub Pages workflow files             | Prepared; account execution pending                                                                                       |
| Custom domain                           | Not configured                                                                                                            |
| Source/distribution ZIP | Created and verified: `Tuki-v0.1.0-source.zip` and `Tuki-v0.1.0-website.zip` |

## Recommended next verification sequence

1. Run the prepared Playwright suite in a permitted local/CI browser environment and address actual failures.
2. Test a fully cached production build with the network disconnected, including reload and lazy-loaded writing/drawing/game routes.
3. Complete a narrow-viewport review and physical Android/iOS/touch/stylus checks, including install and voice behaviour.
4. Obtain independent language/teaching review, prioritising pronunciation and any proposed Bengali stroke-validation expansion.
5. Publish the reviewed source through the documented workflow, then verify the returned live URL and repeat the critical production flows.

Each new check should record its actual environment, source revision, result and remaining limits. Preserve earlier failures/recovery notes rather than silently turning unrun coverage into a pass.

## Final report-label verification

After the final production update, the parent page was opened again through its gate. The writing result visibly read **Validated strokes / যাচাইকৃত রেখা: 3/3**, with a note that accepted retries are included. The mathematics game remained **6/6 first-try answers** and the vowel lesson **2/3**. Drawing was labelled **Practice / চর্চা**. The learning home was left available for review.

## Final archive checks

`Tuki-v0.1.0-source.zip` contains the `tuki-learns/` source folder, documentation, GitHub workflows, tests and all included assets. `Tuki-v0.1.0-website.zip` contains the deployable `dist/` folder and a short Bengali readme. Both archives passed ZIP CRC verification, duplicate/path checks, required-file checks and manifest-to-file checks for all 1,059 audio entries. Dependencies, private environment files, transient runtime metadata and test-user backups are excluded. SHA-256 checksums are supplied in `Tuki-v0.1.0-SHA256SUMS.txt`.
