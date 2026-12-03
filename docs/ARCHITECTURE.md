# Architecture

Tuki 0.2.0 is a static, browser-local learning application built with React, TypeScript and Vite. It does not require an application backend, paid API or account system. The main design goal is to keep content, interaction rules and persistence understandable enough to extend without adding a second implementation for each lesson. The [0.2.0 audit](AUDIT-0.2.0.md) records changes from the initial source release; [QA](QA.md) records executed verification.

## Main data flow

```mermaid
flowchart TD
  A["Authored curriculum"] --> B["Learning and quiz UI"]
  G["Game and stroke rules"] --> C["Games and studios"]
  B --> D["Completion event"]
  C --> D
  D --> E["Progress state"]
  E --> F["Local repository"]
  E --> P["Parent reports and rewards"]
  B --> S["Audio manager"]
  C --> S
```

The shared `ActivityProps` contract provides a language, starting level, speech callback and completion callback. Feature modules do not need to know how the parent dashboard renders results. Lessons and games report the outcome of a finished activity; centralized progress rules decide how replays affect the stored record.

## Application shell and routes

`src/App.tsx` owns the responsive shell, navigation, active profile, learning-session timing, parent gate and top-level dialogs. Feature modules are lazy-loaded with React `lazy`/`Suspense` where appropriate. `ErrorBoundary` provides a recovery surface for unexpected rendering errors.

Routes use the URL hash, for example `#/learn/bangla`, `#/lesson/bn-vowels`, `#/games`, `#/writing` and `#/parent`. The server always serves the static entry document, while the browser resolves the hash. This avoids needing a server-side history-rewrite rule on a GitHub Pages project site. `base: './'` keeps built asset references relative.

Root-level static `404.html` and `offline.html` are generated from the application shell. They are useful fallback entry documents, but should not be taken as evidence that every arbitrary deep path works without the intended hash route.

Internal route changes and browser traversal use `core/navigation.ts` and `core/routeHistory.ts`. A cancelable `tuki:navigate` event lets the drawing studio retain dirty work until the user chooses. Indexed history entries restore the original position after a canceled Back action instead of replacing the preceding URL. Old entries without metadata or a discoverable browser position use a conservative new-branch fallback, which can discard forward history. Reload/closing protection also depends on the browser honoring `beforeunload` after user interaction.

## Shared domain contracts

`src/types.ts` defines:

- `Language`: `bn` or `en`.
- `Level`: one of three starting bands.
- `Lesson`, `LearningCard`, `Question` and `Story`: serialisable content contracts.
- `CompletionEvent`: a stable activity ID, subject, title and two numeric practice-result fields (`correct`/`total`), whose meaning is explicitly labelled by feature.
- `ActivityProps`: the feature interface used by learning/game/studio screens.

The curriculum is centralized in `src/content/curriculum.ts`. It is TypeScript data, not a remote content feed or executable lesson markup. The content tests validate inventory completeness, IDs, answer bounds, arithmetic, weekday labels and narration language. A future content editor can export this schema, but the release contains no administrator CMS.

## Learning and assessment semantics

Cards introduce a small idea; questions check recognition or understanding. A child can try again after a wrong answer. Lesson and story quizzes count correct first attempts. Reviewing cards or rereading the story preserves the current question and previous attempts within the open activity. This is a practice result, not a measure of unaided recall. An explicit replay starts a new attempt; unfinished quiz state is not saved across a route exit or full reload.

`src/features/learning/quizState.ts` owns atomic question transitions. Actions identify the expected question, so repeated answers, stale Next actions and repeated completion cannot add points or skip questions. Hidden review panes keep the current quiz mounted. Essential picture clues have bilingual accessible descriptions, and a new question receives heading focus; actual assistive-technology coverage is recorded separately in QA.

Scored game questions report unassisted correct first attempts where the game tracks assistance. Memory Garden records participation with `correct: 0, total: 0`: discovering hidden cards involves chance, so its result is not an accuracy percentage. Existing memory records are normalized to the same participation semantics when read.

**Guided writing uses different semantics:** its count is the number of strokes successfully validated, including strokes completed after retrying. For example, A can display 3/3 validated strokes after an earlier reversed stroke was rejected. That result must be labelled as validated strokes, not 3/3 correct first attempts. Free drawing and unscored sample practice are participation records. These result types must not be combined into one cross-activity accuracy claim.

The main record retains the best saved attempt while increasing the attempt count and latest-practice timestamp. Stars are derived from stable completed IDs instead of appended every time a screen is replayed. Memory, free drawing and sample handwriting record participation with `total: 0`; they must not be turned into accuracy percentages.

The parent dashboard shows the latest six activity results and can expand to the complete result list, including lessons, games and studio work, with attempt counts. The four subject percentages are explicitly labelled as lesson-quiz accuracy; they do not silently imply that unscored drawing or every game has a comparable mastery percentage.

A practice summary is not a standardized test, school grade, handwriting diagnosis or proof that a child has mastered a skill. Item-level spaced repetition is a future extension; the current storage model is activity-oriented.

## Progress and local data

`src/core/progress.ts` contains the model, validation and `ProgressRepository` interface. The default adapter uses `localStorage` under `tuki-learning-v1`. `useAppState` bridges that adapter to React state.

`progressController.ts` applies queued functional edits to the freshest persisted state and keeps the active child selection local to each open tab. Participating writers use Web Locks when available. Failed edits are retained as operations and replayed over fresh data on recovery; a confirmed imported backup is an intentional whole-state replacement. A throwing edit settles the queue and reports failure. Without Web Locks, fresh-read merging reduces stale writes but cannot guarantee serialization of perfectly simultaneous tabs.

```mermaid
flowchart TD
  A["User action"] --> B["React app state"]
  B --> C["Validated local save"]
  D["JSON backup import"] --> V["Size and schema validation"]
  V --> Q["User confirms replacement"]
  Q --> B
  C --> E["Browser localStorage"]
  E --> L["Validated startup load"]
  L --> B
```

The serialized state includes `schemaVersion`, profiles, the active profile ID, settings and onboarding state. Each profile contains a nickname, avatar choice, starting level, activity results and daily active-learning seconds. A real name or exact date of birth is not required.

The import path validates profile count, ID format, numeric bounds, supported subjects and suspicious object keys; the UI also limits imported file size. Corrupt or inaccessible storage falls back to a usable initial state and the application reports save failures. It does not silently treat local storage as guaranteed durable storage.

Drawing images use a separate local gallery key, `tuki-artwork-v1`, with up to six validated PNG data URLs. All profiles using the same browser and site share this gallery. Saving a new picture to a full gallery is refused without deleting an existing picture; the user can explicitly delete an unwanted entry or download the current work instead. Downloading does not remove a saved entry. Version checks protect against overwriting an image that changed in another tab, and failed saves preserve the open canvas.

A progress JSON backup does not include artwork. Download PNGs separately. Clearing browser/site data removes the gallery; there is no cloud synchronization or private gallery per profile.

Local dates use the device's calendar date. Hidden or idle tabs should not add active learning time. Daily limits and break prompts are local family controls; someone with access to browser tools/storage can change local records.

## Games

`src/features/games/engine.ts` owns authored spelling data, question generation, seeded randomness for tests, pair counts and stable activity IDs. The screen uses three interaction engines:

1. Round-based question/answer practice.
2. Memory-card matching.
3. Picture-to-word matching, with pointer drag and tap/keyboard alternatives.

The eight named activities combine these engines with different learning objectives. This avoids counting minor language/difficulty variants as extra games. Listening can reveal a word as an assisted alternative. Arithmetic generation excludes negative subtraction answers, zero divisors and division remainders in this release. See `GAMES.md` for detailed rules.

## Writing and drawing engines

Writing is expressed in a normalized coordinate space rather than screen pixels. `tracing.ts` stores original English capital/digit paths and evaluates the user's stroke using minimum length, start/end proximity, direction, path similarity and coverage. Validation tolerances support practice; they do not guarantee recognition of arbitrary handwriting.

Only the current guided uppercase/digit paths are automatically evaluated. Bangla, lowercase English and Bangla digits use correctly shaped font samples and free practice. Their completion events are participation events. The UI and documentation must preserve this distinction.

The drawing studio uses separate canvas layers for artwork and optional guides, bounded history snapshots, pixel-based flood fill and original template paths. Export renders artwork to PNG. Template/mode changes protect work through confirmation where implemented. Shapes and pointer coordinates are mapped into a fixed backing-canvas space to support responsive display. See `TRACING.md` for validation details and test boundaries.

## Audio pipeline

`src/core/audio.ts` is the only runtime speech coordinator. It cancels a previous utterance before starting a new one and exposes status to the UI.

```mermaid
flowchart TD
  A["Listen action"] --> B{"Local language voice?"}
  B -->|"Yes"| C["Device speech"]
  B -->|"No or failed"| D["Bundled clip lookup"]
  C -->|"Fails to start"| D
  D --> E{"Clip available?"}
  E -->|"Yes"| F["MP3 playback"]
  E -->|"No"| G["Visible fallback message"]
```

The selected language follows the learning material. Bangla lessons remain Bangla speech even when interface navigation is English. English letters/words use English speech. Other subjects use separate `spoken`/`spokenEn` strings rather than reading mixed-language labels blindly.

A local device voice is preferred. Remote device voices require the optional setting, which defaults off. Bundled clips are referenced through `public/audio/manifest.json`; no paid runtime speech API is required. The build tool gathers curriculum, game and studio phrases, synthesizes original text and records metadata in `public/audio/build-info.json`. Its eSpeak tooling is a build dependency external to the browser bundle.

The fallback is synthetic speech. Whole example words are not isolated phoneme recordings. Human pronunciation review is an independent content task, and unreviewed clips must not be described as native-teacher approved.

After changing narration or recordings, regenerate the clips and manifest and create a fresh production build. The build hashes audio filenames and bytes, so changed recording bytes produce a new audio version even when the filename is unchanged. The 0.2.0 catalogue contains 1,129 synthetic clips; exact generation metadata is in `public/audio/build-info.json` and measured release results are in [QA](QA.md).

## Offline and updates

`scripts/build-offline.mjs` enumerates the completed `dist/` output. It hashes core asset names and bytes, the readable worker runtime and the audio-content version to create the core cache version. The core includes local fonts/content/chunks and avoids downloading all MP3s during the first install. The service worker handles same-origin GET requests for the app's entry documents and known assets inside its scope; unrelated static documents and downloads pass through.

Navigation uses the **cached core `index.html` shell first**. It goes to the network only if that shell is missing; if neither path is available, it returns a failed response. Keeping the active shell with its matching cached chunks avoids mixing a newly fetched HTML entry with an older active build. Core static files and successful audio requests are cached. Settings provide an explicit full-audio download with progress/failure counts. Browser storage limits, eviction or interrupted downloads can still affect availability.

An updated worker waits for the user's update action. Core assets and audio use separate version keys. The audio version is derived from the referenced MP3 filenames and bytes, so a UI-only build reuses the same audio-cache key. An audio-content change creates a new audio-cache version; activation removes obsolete core and audio caches for the same scope and claims clients. The current implementation replaces the audio cache as a whole when its content version changes. Upgrading from the older core-versioned cache can also require preparing audio again. Browser storage eviction remains possible.

Cached audio supports byte-range responses. Runtime caching stores complete successful responses and does not substitute a partial response for a complete audio file. Progress remains in local storage, separate from asset caches. Changes to state schema need their own migration; a new service worker alone does not migrate user data.

Offline operation depends on a successful initial load and cache preparation. PWA installation depends on platform/browser capabilities and secure hosting. `npm run dev` is not a production service-worker acceptance test.

## Security and privacy boundaries

React renders curriculum text as text. The release does not fetch third-party learning content, embed remote videos, collect account credentials, expose child profiles publicly or provide person-to-person chat. Browser/hosting providers may still have their own operational telemetry.

The parent gate is a convenience barrier. It is not authentication, age verification or legal consent capture. Local child profiles are not separate security principals. Any future account, sync, classroom or payment feature changes the privacy/security model and needs a deliberately designed server-side boundary.

See `SECURITY.md` for vulnerability reporting and `CONTENT_LICENSE.md` for independent asset/dependency rights.

## Deployment and extension points

A normal build creates static assets. GitHub Pages or another HTTPS static host can serve `dist/`; no server process must stay running in production. The source repository includes CI and Pages workflow definitions, but those definitions do not prove a repository or deployment already exists.

Potential future adapters include:

- A durable IndexedDB progress repository for larger local data.
- A consented, authenticated sync repository with conflict handling and deletion semantics.
- A teacher-reviewed content/audio pipeline exporting the existing schema.
- Additional game rule modules and reviewed stroke inventories.

Each extension should preserve stable IDs and deterministic tests. The present `ProgressRepository` boundary makes replacement understandable, but it is not a completed Firebase/Supabase integration.

## Verification map

| Layer            | Useful verification                                                               |
| ---------------- | --------------------------------------------------------------------------------- |
| Authored content | Inventory/ID/answer checks plus independent language/teacher review               |
| Pure engines     | Deterministic mathematical, matching, stroke and history tests                    |
| State/storage    | Corrupt input, bounded values, replay semantics and backup round trips            |
| React flows      | Browser navigation, modal/focus behaviour, interaction and persistence checks     |
| Offline/audio    | Production service worker, first-load/cache failures, updates and actual playback |
| Real devices     | Touch/stylus, fonts, memory pressure, reduced motion and assistive technology     |

`QA.md` contains actual executed results and known gaps. No layer's automated checks substitute for all of the others.
