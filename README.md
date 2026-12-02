<img src="public/brand/icon.svg" alt="Tuki mascot" width="88" height="88" />

# টুকি · Tuki

### Little steps. Happy learning. / একটু খেলি, অনেক শিখি।

An original, Bangla-first learning web app for children aged 3–9. Explore letters, words, numbers, everyday knowledge, creative activities and short stories, with English navigation and local parent controls.

**Release:** 0.2.0 · **Code:** MIT · **Original content/art:** CC BY 4.0 · **Architecture:** static React PWA, no required backend

Version 0.2.0 revises the initial source release after a content and implementation audit. It remains a supplementary learning library with explicit boundaries. The archive does not by itself create a GitHub repository or a live website. See the [0.2.0 audit](docs/AUDIT-0.2.0.md), [release scope](docs/RELEASE_SCOPE.md) and [actual QA record](docs/QA.md) before describing coverage or test results.

## What changed in 0.2.0

- Corrected Bengali learning text and narration, clarified phonics guidance, and preserved quiz attempts while children review cards or reread a story.
- Made memory-game completion an unscored participation record and strengthened repeated-action handling in learning and games.
- Improved drawing save/conflict handling. The shared local gallery holds up to six pictures and requires explicit deletion when full; it never silently removes the oldest picture.
- Separated audio-cache versions from UI builds, so an unchanged audio catalogue can retain its cache across UI-only updates. Audio changes still require the corresponding cache to be prepared.

The audit and QA documents distinguish source changes, automated checks, observed browser behaviour and remaining verification.

## What is inside

| Area               | Available in this release                                                                                                                                                                           |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Learning library   | 50 lessons, 410 cards and 151 lesson questions across Bangla, English, mathematics and everyday knowledge                                                                                           |
| Stories and rhymes | Four original bilingual stories and two original bilingual rhymes, with 18 comprehension questions                                                                                                  |
| Educational games  | Eight playable activities: memory, picture/word matching, letter recognition, listening, missing-letter spelling, arithmetic, colours/shapes and sequences                                          |
| Writing practice   | Guided stroke order/direction/shape checks for 26 English capitals and ten English digits; visual sample/free practice for Bangla, lowercase English and Bangla digits                              |
| Art studio         | Free drawing, brush/pencil, eraser, fill, shapes, undo/redo, three colouring templates, guided drawing, local gallery and PNG export                                                                |
| Parent controls    | Up to six local profiles, learning level, active-use time, daily limit, break reminders, lesson-quiz summaries, recent/all activity results with attempts, printable report and JSON backup/restore |
| Encouragement      | Completion stars, simple achievement badges and a downloadable encouragement certificate; no public rankings or streak penalties                                                                    |
| Offline support    | Cached lessons, app assets and activities after a successful first load; optional full audio download; install/update controls where supported                                                      |
| Audio              | Local device speech when available, 1,129 prerecorded synthetic fallback clips, repeat controls, voice/sound toggles and speed control                                                              |

### Clear limits

**Bangla and lowercase handwriting are sample-based practice; they are not automatically stroke-validated.** English phonics is introductory, and the bundled synthetic voice has not received independent teacher pronunciation approval. There are no real animal-sound recordings. The certificate celebrates participation and is not an academic credential.

## Screenshots

The current 0.2.0 desktop and 390 px mobile captures document production-preview review. A narrow browser viewport is not physical Android/iOS, touchscreen or stylus certification. The [QA record](docs/QA.md) identifies the actual environments and checks; screenshots do not imply a public deployment.

![Tuki learning home in Bangla](docs/screenshots/desktop.jpg)

[Current mobile view](docs/screenshots/mobile.jpg)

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

The supplied `public/audio/` assets are reused by normal builds. Regenerating audio is an optional separate content-production task; it is not required to install, run or deploy the existing source release.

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

A suggested repository name for the owner is **`ThisRobiul/tuki-learns`**. It has **not been created by this source package**.

1. Create your repository and push the source, including `package-lock.json`, `.github/`, `public/` and `src/`.
2. In repository **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Run the **Deploy to GitHub Pages** workflow, or push a new commit to `main`.
4. Open the URL returned by the successful deployment job.

The app uses relative Vite assets (`base: './'`) and hash routes such as `#/learn/bangla`, so a project repository path does not require a repository-specific Vite base change.

Read the detailed [বাংলা installation, GitHub, Pages and custom-domain guide](docs/DEPLOYMENT_BN.md). The guide distinguishes an expected URL from a verified live deployment.

## Architecture

```text
src/
  components/          Shared UI, mascot, parent gate and supporting screens
  content/             Typed lessons, stories and content tests
  core/                Audio, progress storage, PWA and state hooks
  features/
    learning/          Subject library, flashcards, quizzes and stories
    games/             Reusable engines, game UI and original artwork
    studio/            Writing geometry, drawing tools and templates
    parent/            Local profiles, reports and controls
  types.ts             Shared domain contracts
public/
  audio/               Included prerecorded fallback clips and manifest
  brand/               Original icon assets
  fonts/               Local Noto fonts and their licence record
scripts/               Offline build and optional audio-generation tools
docs/                  Research, scope, architecture, guides and review records
```

[Architecture and data flow](docs/ARCHITECTURE.md) explains the storage boundary, feature contracts, audio fallback and PWA cache design.

## Privacy and family use

The app does not require a real name, photo, email or account. Learning progress is stored in this browser. It has no chat, advertising or analytics SDK. An optional remote-device voice setting is off by default; enabling it may send lesson text to the device voice provider.

Clearing browser data can erase progress and drawings. Shared-device profiles are convenience records, not separately authenticated accounts. All profiles using the same browser and site share one artwork gallery. It holds up to six pictures; when full, explicitly delete an unwanted saved picture to make room, or download the current picture instead. Downloading a picture does not delete its saved copy.

Progress JSON backups do not include artwork. Use the parent dashboard to export progress and the art studio to download PNGs separately. There is no cloud synchronization. Hosting providers and browsers may maintain their own operational logs; this app does not claim legal privacy certification.

## Content and audio contributions

Lesson IDs are persisted in progress records. Keep existing IDs stable, write original content, verify mathematical answers and distinguish English letter names from phonemes. Do not add unlicensed textbook pages, famous poems, stock illustrations or audio recordings.

See [curriculum guide](docs/CURRICULUM.md), [game engine notes](docs/GAMES.md), [tracing boundaries](docs/TRACING.md), [contribution guide](CONTRIBUTING.md) and [content/asset licences](docs/CONTENT_LICENSE.md).

## Documentation

- [Research and competitor audit](docs/RESEARCH.md)
- [0.2.0 content and implementation audit](docs/AUDIT-0.2.0.md)
- [Curriculum inventory and teaching boundaries](docs/CURRICULUM.md)
- [Requirement-by-requirement release scope](docs/RELEASE_SCOPE.md)
- [Architecture](docs/ARCHITECTURE.md)
- [বাংলা deployment guide](docs/DEPLOYMENT_BN.md)
- [Executed checks and remaining QA](docs/QA.md)
- [Roadmap](docs/ROADMAP.md)
- [Professional project/LinkedIn description](docs/LINKEDIN.md)
- [Changelog](CHANGELOG.md)
- [Security reporting](SECURITY.md)

## Licences and credits

Application code is [MIT](LICENSE). Original learning content, stories, artwork and project-controlled narration output are **CC BY 4.0**. Noto fonts remain **OFL 1.1** and Lucide icons retain their **ISC/Feather notices**. Literal emoji use system glyphs; no emoji font is distributed.

See [the complete content and asset register](docs/CONTENT_LICENSE.md). The name **Tuki / টুকি** is a working brand; trademark/domain clearance has not been performed. This independent project is not affiliated with or endorsed by the reference apps, NCTB, Khan Academy or Duolingo.

Created for **Robiul Islam** and the Tuki open-source project, with AI-assisted development and original content production.
