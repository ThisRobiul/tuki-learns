<img src="public/brand/icon.svg" alt="Tuki mascot" width="88" height="88" />

# টুকি · Tuki

### Little steps. Happy learning. / একটু খেলি, অনেক শিখি।

An original, Bangla-first learning web app for children aged 3–9. Explore letters, words, numbers, everyday knowledge, creative activities and short stories, with English navigation and local parent controls.

**Development version:** 0.3.0 · **Code:** MIT · **Original content/art:** CC BY 4.0 · **Architecture:** static React PWA, no required backend

Version 0.3.0 adds a bilingual vocabulary explorer and a new neural narration pipeline to the audited learning app. The existing repository is [ThisRobiul/tuki-learns](https://github.com/ThisRobiul/tuki-learns). A prepared release does not establish that this version has been pushed or deployed: the [QA record](docs/QA.md) records verified checks and publication status. See the [release scope](docs/RELEASE_SCOPE.md) for teaching and device-testing boundaries; the [0.2.0 audit](docs/AUDIT-0.2.0.md) remains a historical record.

## What changed in 0.3.0

- Added **164 bilingual vocabulary entries in 12 categories**, each with a Bengali name, English name and a short fact in both languages. Animals, birds and human body parts receive dedicated coverage.
- Added the `#/explore` vocabulary screen, search across the new word library, shareable category/item routes, category translation practice and an interactive body view with **24 named targets**.
- **Voice decision, 3 December 2026:** the user approved a 31-second Google AI Studio / Fola sample (`gemini-3.8-flash-tts`); the API voice identity `en-us-fola` was verified through a read-only metadata request. The owner will generate audio from the complete **1,779-phrase text pack: 905 Bengali and 874 English**, then return ID-named WAV files. The pack includes 46 reviewed spoken forms and 179 optional batches of up to ten phrases. Full audio generation and integration remain pending; the earlier IndicTiny / Kokoro candidate remains held and unapproved. See [voice status](docs/VOICE_STATUS.md) and the [manual delivery guide](docs/MANUAL_AUDIO_DELIVERY_BN.md).
- Made bundled recordings the default playback path, with an explicit device-voice choice and slower playback that preserves pitch. The accepted Google sample is synthetic speech with requested Bangladeshi Bengali delivery; it is not human narration or independent teacher approval. The app still contains the historical narration until the full replacement is reviewed and integrated.
- Added **seven real CC0 animal-call recordings**, cached with the app core, with individual source and licence credits.
- Retained existing curriculum IDs and the progress schema. Restored project guides to the root `docs/` directory so repository documentation links resolve correctly.

The [vocabulary review](docs/VOCABULARY-0.3.0.md), [current voice status](docs/VOICE_STATUS.md), [voice guide](docs/VOICE-0.3.0.md) and [changelog](CHANGELOG.md) explain the changes. The app remains a supplementary learning library.

## What is inside

| Area                | Available in this release                                                                                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Learning library    | 50 lessons, 410 cards and 151 lesson questions across Bangla, English, mathematics and everyday knowledge                                                                                           |
| Vocabulary explorer | 164 bilingual entries in 12 categories; names, short facts, search, category translation practice and a 24-part interactive body view                                                               |
| Stories and rhymes  | Four original bilingual stories and two original bilingual rhymes, with 18 comprehension questions                                                                                                  |
| Educational games   | Eight playable activities: memory, picture/word matching, letter recognition, listening, missing-letter spelling, arithmetic, colours/shapes and sequences                                          |
| Writing practice    | Guided stroke order/direction/shape checks for 26 English capitals and ten English digits; visual sample/free practice for Bangla, lowercase English and Bangla digits                              |
| Art studio          | Free drawing, brush/pencil, eraser, fill, shapes, undo/redo, three colouring templates, guided drawing, local gallery and PNG export                                                                |
| Parent controls     | Up to six local profiles, learning level, active-use time, daily limit, break reminders, lesson-quiz summaries, recent/all activity results with attempts, printable report and JSON backup/restore |
| Encouragement       | Completion stars, simple achievement badges and a downloadable encouragement certificate; no public rankings or streak penalties                                                                    |
| Offline support     | Cached lessons, app assets and activities after a successful first load; optional full audio download; install/update controls where supported                                                      |
| Audio               | Recorded-first synthetic narration, optional device speech, repeat/speed controls, a 1,779-phrase release catalogue and seven real animal calls; see voice receipts and QA for packaged coverage    |

The 410 lesson cards and 164 vocabulary entries total **574 learning cards/entries**. This is not a count of lessons; the lesson count remains **50**. Category practice is an added explorer activity, not a relabelling of the existing eight games.

### Clear limits

**Bangla and lowercase handwriting are sample-based practice; they are not automatically stroke-validated.** English phonics is introductory, and the synthetic voices have not received independent teacher pronunciation approval. Vocabulary emojis are illustrative cues; some entries share a generic symbol, so they are not species-identification pictures. The certificate celebrates participation and is not an academic credential.

## Screenshots

The [QA record](docs/QA.md) identifies the version and environment for release captures. Until that record identifies replacement captures, the desktop and mobile images below are historical 0.2.0 views. A narrow browser viewport is not physical Android/iOS, touchscreen or stylus certification, and screenshots do not establish a public deployment.

![Tuki learning home in Bangla](docs/screenshots/desktop.jpg)

[Mobile capture](docs/screenshots/mobile.jpg)

Historical 0.1.0 screenshots, retained for comparison: [English interface](docs/screenshots/english.jpg) · [Writing board](docs/screenshots/writing.jpg) · [Drawing studio](docs/screenshots/drawing.jpg) · [Parent dashboard](docs/screenshots/parent.jpg). These four images do not represent the final 0.2.0 controls or result wording.

## Run locally

Start with the [বাংলা quick-start and upgrade guide](docs/START_HERE_BN.md) for archive selection, backup steps and changes affecting existing progress.

Use **Node.js 24 LTS** and npm. Node 22.18 or newer is also suitable for the project tooling; Node 24 is the documented/CI default. No API key, `.env` file, paid service or database is required.

Extract the source ZIP, open a terminal in the folder containing `package.json`, then run:

```bash
npm ci
npm run dev
```

Open the URL Vite prints in the terminal. Do not open `index.html` directly with a `file://` URL: modules and service workers need an HTTP(S) server.

### Production build and preview

```bash
npm run build
npm run preview
```

The deployable website is generated in `dist/`. The build also creates the service worker, `404.html`, `offline.html` and `.nojekyll`. PWA/offline behaviour is enabled in the production build, so test it with the production preview or a deployed HTTPS site, not only the development server.

Normal builds reuse `public/audio/` and `public/sounds/`; they do not run a speech model. Neural voice production is a separate maintainer task documented in the [voice guide](docs/VOICE-0.3.0.md). Preserve the complete release assets and their manifests when copying or publishing the project.

## Useful commands

| Command                 | Purpose                                                                                      |
| ----------------------- | -------------------------------------------------------------------------------------------- |
| `npm run dev`           | Start Vite development mode                                                                  |
| `npm run typecheck`     | Check the TypeScript project                                                                 |
| `npm test`              | Run the Vitest unit/content/engine suite                                                     |
| `npm run test:watch`    | Watch unit tests during development                                                          |
| `npm run audit:content` | Run curriculum integrity checks                                                              |
| `npm run lint`          | Run ESLint                                                                                   |
| `npm run format`        | Format source/docs with Prettier; this modifies files                                        |
| `npm run build`         | Type-check, build and generate offline assets                                                |
| `npm run preview`       | Serve the built app locally                                                                  |
| `npm run test:e2e`      | Run the configured Playwright browser suite; browser installation is a separate prerequisite |

For a local browser-test environment, install the browser required by the Playwright configuration with `npx playwright install chromium`, then run the test command. This instruction is not evidence that a browser suite passed in the preparation environment. See [QA](docs/QA.md) for actual results.

## Publish with GitHub Pages

The existing repository is **[ThisRobiul/tuki-learns](https://github.com/ThisRobiul/tuki-learns)**. Update that repository rather than creating another copy.

1. Fetch the existing repository, review the release changes and push the tested source to `main`, including `package-lock.json`, `.github/`, `docs/`, `public/` and `src/`.
2. In repository **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Run the **Deploy to GitHub Pages** workflow, or push a new commit to `main`.
4. Open the URL returned by the successful deployment job.

The app uses relative Vite assets (`base: './'`) and hash routes such as `#/learn/bangla` and `#/explore`, so a project repository path does not require a repository-specific Vite base change. The expected project address is `https://thisrobiul.github.io/tuki-learns/`; confirm the deployed version and Actions result before sharing it as the 0.3.0 release.

Read the detailed [বাংলা installation, GitHub, Pages and custom-domain guide](docs/DEPLOYMENT_BN.md). The guide distinguishes an expected URL from a verified live deployment.

## Architecture

```text
src/
  components/          Shared UI, mascot, parent gate and supporting screens
  content/             Typed lessons, stories, vocabulary and integrity tests
  core/                Audio, progress storage, PWA and state hooks
  features/
    learning/          Subject library, flashcards, quizzes and stories
    explore/           Vocabulary, category practice and body exploration
    games/             Reusable engines, game UI and original artwork
    studio/            Writing geometry, drawing tools and templates
    parent/            Local profiles, reports and controls
  types.ts             Shared domain contracts
public/
  audio/               Generated narration, manifest and build receipts
  sounds/              Seven real CC0 animal calls and source credits
  brand/               Original icon assets
  fonts/               Local Noto fonts and their licence record
scripts/               Offline build and optional audio-generation tools
docs/                  Research, scope, architecture, guides and review records
```

[Architecture and data flow](docs/ARCHITECTURE.md) explains the storage boundary, feature contracts, audio fallback and PWA cache design.

## Privacy and family use

The app does not require a real name, photo, email or account. Learning progress is stored in this browser. It has no chat, advertising or analytics SDK. Bundled narration plays without a live speech API. Device speech is an explicit alternative; the separate remote-device voice permission is off by default, and enabling it may send lesson text to the device voice provider.

Clearing browser data can erase progress and drawings. Shared-device profiles are convenience records, not separately authenticated accounts. All profiles using the same browser and site share one artwork gallery. It holds up to six pictures; when full, explicitly delete an unwanted saved picture to make room, or download the current picture instead. Downloading a picture does not delete its saved copy.

Progress JSON backups do not include artwork. Use the parent dashboard to export progress and the art studio to download PNGs separately. There is no cloud synchronization. Hosting providers and browsers may maintain their own operational logs; this app does not claim legal privacy certification.

## Content and audio contributions

Lesson and explorer completion IDs are persisted in progress records. Keep existing IDs stable, write original content, verify mathematical answers and distinguish English letter names from phonemes. Preserve exact approved narration text when rebuilding clips. Do not add unlicensed textbook pages, famous poems, stock illustrations or audio recordings.

See [curriculum guide](docs/CURRICULUM.md), [game engine notes](docs/GAMES.md), [tracing boundaries](docs/TRACING.md), [contribution guide](CONTRIBUTING.md) and [content/asset licences](docs/CONTENT_LICENSE.md).

## Documentation

- [Research and competitor audit](docs/RESEARCH.md)
- [0.2.0 content and implementation audit](docs/AUDIT-0.2.0.md)
- [Curriculum inventory and teaching boundaries](docs/CURRICULUM.md)
- [0.3.0 vocabulary inventory and review notes](docs/VOCABULARY-0.3.0.md)
- [0.3.0 neural voices, sources and regeneration](docs/VOICE-0.3.0.md)
- [Requirement-by-requirement release scope](docs/RELEASE_SCOPE.md)
- [Architecture](docs/ARCHITECTURE.md)
- [বাংলা deployment guide](docs/DEPLOYMENT_BN.md)
- [Executed checks and remaining QA](docs/QA.md)
- [Roadmap](docs/ROADMAP.md)
- [Earlier project/LinkedIn draft; update claims and links before reuse](docs/LINKEDIN.md)
- [Changelog](CHANGELOG.md)
- [Security reporting](SECURITY.md)

## Licences and credits

Application code is [MIT](LICENSE). Original learning content, stories and artwork are **CC BY 4.0**. The IndicTiny Bengali model is **CC BY 4.0**; Kokoro is **Apache 2.0**. Model licences and generated-output provenance are documented separately in the [voice guide](docs/VOICE-0.3.0.md). The seven animal calls are **CC0**, with source records in [their credits](public/sounds/credits.json). Noto fonts remain **OFL 1.1** and Lucide icons retain their **ISC/Feather notices**. Literal emoji use system glyphs; no emoji font is distributed.

See [the complete content and asset register](docs/CONTENT_LICENSE.md). The name **Tuki / টুকি** is a working brand; trademark/domain clearance has not been performed. This independent project is not affiliated with or endorsed by the reference apps, NCTB, Khan Academy or Duolingo.

Created for **Robiul Islam** and the Tuki open-source project, with AI-assisted development and original content production.
