# Educational games

**Release:** 0.2.0. The [release audit](AUDIT-0.2.0.md) records corrections; [QA](QA.md) records executed checks and browser observations.

Tuki includes **eight playable activities**, implemented through three interaction engines: a round-based multiple-choice engine, a memory-card engine, and a picture-to-word matching engine. Variants are not counted as additional games.

| Activity          | Learning aim                                           | Level adjustment                                                                                                          |
| ----------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Memory garden     | Observe and remember picture locations                 | 3, 4, or 6 pairs                                                                                                          |
| Picture partners  | Connect a picture with a written word                  | 3, 4, or 6 pairs; Bangla / English selection                                                                              |
| Letter detective  | Visual letter recognition                              | Bengali vowels, then consonants; English capitals, then capital-to-lowercase correspondence                               |
| Listen & discover | Connect a spoken word with its picture                 | 3 or 4 choices; Bangla / English selection                                                                                |
| Word workshop     | Complete an explicitly authored missing-letter word    | Short words, then longer words; Bangla / English selection                                                                |
| Number adventure  | Counting and arithmetic                                | Level 1: totals to 5; level 2: addition/subtraction to 20; level 3: addition, subtraction, multiplication, exact division |
| Colors & shapes   | Identify colors, basic 2D shapes and simple properties | 3 or 4 choices, more colors, triangle side-count prompt                                                                   |
| What comes next?  | Recognize repeating patterns and numeric sequences     | AB patterns; ABC/AAB and small number steps; larger number steps                                                          |

## Implementation

- `src/features/games/GamesPage.tsx` is the exported React feature. It receives `ActivityProps` and optional `initialGame` (one of the game IDs).
- `engine.ts` owns question generation, the original word/picture catalogue, deterministic random generators for tests, and stable completion IDs.
- `GameArt.tsx` contains original SVG drawings. No stock illustration or external asset request is used.
- `games.css` contains scoped responsive styles and reduced-motion handling.
- `getGameAudioPhrases()` returns all spoken game text in Bengali and English for build-time offline audio generation. The `speak` callback is provided by the app's centralized audio manager.

## Interaction and accessibility

All game choices are buttons. Memory cards reveal their accessible names only when exposed. Matching can be completed by tapping a picture and then a word, by keyboard activation, or by dragging a picture with a pointer. There is no timer, leaderboard, streak penalty or negative sound. Incorrect answers invite another try. Correct answers wait for the child's explicit Next action.

Listening choices become available after requesting audio or opening the hint. Listening offers an explicit **See the word** fallback. It marks the question as assisted immediately in a pure attempt-state transition, so it does not count as a correct first attempt even when the child requests audio afterwards. The correct picture's label is available to assistive technology; this supports a visual-accessibility alternative and means this activity is not an auditable hearing assessment.

## Progress contract

Scored round-based games and picture matching report `correct` (unassisted correct first attempts) and `total`. Every activity can still be completed after mistakes. The completion screen celebrates finishing, without displaying a competitive score to the child. The parent dashboard may display a labelled practice result.

Memory Garden records participation with `correct: 0, total: 0`. Discovering hidden cards involves chance, so memory completion does not store an accuracy percentage. Previously saved memory results are normalized to this participation meaning when read. Mismatched cards remain visible until the child chooses to turn them over again.

Picture matching counts each picture once, excluding a picture if it was previously matched incorrectly. These are practice signals, not standardized mastery measurements. Answer and completion transitions reject repeated/stale actions so they cannot award duplicate points or completions.

Completion IDs use persistence-safe alphanumeric/hyphen keys and are stable across replays. Cosmetic locale changes do not create new identities for math, memory, shape or pattern games. Bengali and English language-learning activities are separate skills. The centralized progress store must award completion stars only once per stable ID, and retain the best score on replay.

## Deliberate boundaries

- Animal-sound identification is not claimed: this release provides **spoken animal/picture names**, not recordings of real animal sounds.
- The generated arithmetic deliberately excludes negative results, remainders and zero divisors.
- Letter detective is visual matching. It is not phonics instruction or a speech-recognition assessment.
- No microphone, account, remote API, tracking library or third-party image request is used.
- The random generator is for varied educational practice, not security-sensitive randomness.
- Actual audio playback quality, touch gestures, screen-reader behavior and low-end-device performance require device checks in addition to the pure-engine unit tests. See the repository's final QA report for what was actually executed.

## Test scope

The accompanying Vitest suite verifies mathematical validity over many seeded cases, question-answer uniqueness, authored spelling reconstruction (including Bengali vowel marks), sequence validity, pair counts, script formatting, English letter-case mapping, stable completion IDs, complete speech catalogue coverage, nonmutating reproducible shuffles, hint/first-attempt state transitions, unscored memory results and duplicate-answer guards. See [QA](QA.md) for measured run results. These checks do not replace browser interaction, audio or physical-device tests.
