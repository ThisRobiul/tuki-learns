# Contributing to Tuki

Thank you for helping make thoughtful Bangla/English learning tools. Contributions should improve a real learning task, accessibility, correctness or maintainability.

## Set up

Use Node 24 and npm:

```bash
npm ci
npm run dev
```

Before proposing a change, read [release scope](docs/RELEASE_SCOPE.md), [architecture](docs/ARCHITECTURE.md) and the relevant content/game/studio guide. For work that changes learning or data behaviour, explain the intended outcome before adding more controls or dependencies.

## Branch and pull request

Create a focused branch, make the smallest coherent change and use the pull-request template. Describe the problem, the resulting behaviour and checks you actually ran. Add screenshots for meaningful UI changes, using invented sample profiles rather than children's personal information.

Run relevant checks:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

Use the Playwright suite for interaction changes when a browser environment is available. Record an unrun test as **not run**, with its reason. A screenshot or unit test does not establish full mobile, touch, accessibility or offline compatibility.

## Content changes

- Add original or clearly licensed text and media. Do not copy competitor content, textbook pages or poems without permission that covers redistribution.
- Keep released lesson/question/card IDs stable. If the learning objective changes materially, add a new ID and document any progress migration.
- Provide Bangla and English titles/descriptions. Keep spoken text language-clean and distinguish a letter name from a phoneme.
- Verify facts with primary sources when appropriate; add the URL and review date to the research record.
- Verify every answer key and avoid duplicate or ambiguous choices.
- Keep arithmetic age-appropriate, avoid unintended negative answers/zero division and add independent tests for generated content.
- Changes to narration require updating the prerecorded audio manifest and documenting the source/licence. Synthetic output is not human pronunciation approval.
- Include a native-speaker/teacher review if one actually occurred. Name the review scope and date with permission; never imply professional signoff from automated tests.

## Code and privacy

Use typed domain contracts and feature boundaries. Prefer the existing interaction engines over parallel one-off implementations. Handle unavailable storage, audio and browser APIs gracefully. Do not use `dangerouslySetInnerHTML` for lesson text or import arbitrary executable content.

Do not add analytics, advertisements, user chat, account requirements or remote child-data transfers without a separately reviewed product/privacy decision. Never commit credentials, real child data, progress exports or personal screenshots. `VITE_` values become public browser code; they are not secrets.

## Accessible interactions

Keep visible focus, semantic controls, readable labels and keyboard/tap alternatives to drag gestures. Respect reduced motion. Audio activities need a clear non-audio alternative, while accurately marking any assisted response. Do not introduce countdown pressure, leaderboards or punitive streak mechanics.

## Writing and drawing

Stroke templates must be intentionally authored and checked. A character's presence in the alphabet library does not make it a validated handwriting guide. Do not turn approximate similarity into a claim of professional handwriting assessment. Preserve coordinate normalization, direction/coverage checks and history limits.

## Rights and attribution

By submitting your own code, you agree to contribute it under MIT. Original educational/visual/audio material should be contributed under CC BY 4.0, with any third-party exception explicitly declared and compatible with redistribution. Include recording consent and source/licence information for new audio. Retain upstream font and icon notices.

Follow the [Code of Conduct](CODE_OF_CONDUCT.md). Report sensitive security issues through the process in [SECURITY.md], not a public exploit description.
