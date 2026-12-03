# Tuki curriculum and content guide

**Version:** 0.2.0 content audit; original curriculum introduced in 0.1.0 · **Date:** 2 December 2026

The source of truth is `src/content/curriculum.ts`. IDs are stable because device progress refers to them. This is an original supplementary learning library; it is not a full school syllabus or a certified assessment.

The [0.2.0 audit](AUDIT-0.2.0.md) records corrections to Bengali hygiene wording, narration punctuation and comparison phrasing, an equal-group division question, phonics guidance and one English rhyme stanza. All published lesson, card, story and question IDs are preserved. [QA](QA.md) records actual checks and remaining review.

## Current content inventory

| Subject            | Lessons | Main coverage                                                                                                                                                                                                          |
| ------------------ | ------: | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bangla             |       9 | 11 vowels; traditional 39 consonant/sign entries; familiar words; all 10 vowel signs; word formation; short sentences; 8 conjunct examples; spelling; opposites                                                        |
| English            |       9 | A–Z, a–z, picture vocabulary, initial sound guidance, three-letter blending, simple sentences, spelling, reading comprehension, kind phrases                                                                           |
| Mathematics        |      15 | 0–20; 1–100 in groups of ten; comparison; shapes; addition/subtraction; patterns; multiplication/division; 2–10 tables; halves/quarters; clocks; pretend taka calculations; length/mass/volume units                   |
| Our world          |      17 | Colours; fruit; animals/birds; body; vegetables; transport; family/community jobs; weekdays; Gregorian months; Bangla months/seasons; Bangladesh; hygiene; safety; environment; solar system; simple science; feelings |
| Stories and rhymes |       6 | Four original stories and two original rhymes, each with full Bangla/English text and three comprehension checks                                                                                                       |

**Totals:** 50 lessons; 410 learning cards; 151 lesson questions; 18 story/rhyme questions. Counts describe available authored content, not independent lesson plans for every school day.

## Starting bands and progression

| Starting level | Suggested ages | Authored lessons | Intended activity                                                                                                                        |
| -------------- | -------------- | ---------------: | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 1 · Explore    | 3–4            |               14 | Name pictures, recognise familiar letters, count small groups, identify colours/shapes and talk about feelings with a caregiver.         |
| 2 · Build      | 5–6            |               18 | Connect letter forms to words, practise vowel signs and sound awareness, read short sentences, add/subtract and learn everyday routines. |
| 3 · Discover   | 7–9            |               18 | Read for meaning, practise conjuncts/spelling, explore equal groups/fractions/measurement and ask questions about nature/science.        |

Age is a starting suggestion, not a gate on a child's ability. Adults should adjust difficulty and stop when a child is tired. For younger children, display a handful of cards at a time; the full alphabet inventories are references rather than required single-session workloads.

## Teaching model

1. Introduce one observable skill, such as matching a letter, counting objects or identifying a safe action.
2. Show and discuss the cards. Pronounce meaningful examples instead of rushing through a list.
3. Let the child answer a few questions. Give calm feedback and allow another attempt. Cards and story text can be revisited without resetting the current quiz's attempt history.
4. Revisit difficult items in a later short session. An incorrect choice is learning information, not failure.
5. Transfer the activity away from the screen: find a round plate, count three spoons, draw a leaf or read a real book together.

The saved quiz result counts correct first attempts, not unaided recall or certified mastery. An explicit replay starts a fresh attempt. In-progress answers are retained while reviewing the open activity, but are not persisted across a route exit or full browser reload. Picture clues have original Bangla/English accessible descriptions; repeated counting objects remain a sequence for the learner to count.

## Important language distinctions

### Bangla

- The traditional 39-entry consonant chart includes `ৎ`, `ং`, `ঃ`, `ঁ`. These are not all independent consonant phonemes. The app describes the inventory as “বর্ণ ও চিহ্ন” where that matters.
- Not every entry naturally begins a familiar word. Examples for `ঙ`, `ঞ`, `ণ`, `ড়`, `ঢ়`, `য়` and signs may occur in the middle/end of a word. Do not turn every card into “X দিয়ে Y” narration.
- There is no separate অ-কার. The vowel-sign lesson contains ten signs.
- `ক্ষ` is represented as `ক্ + ষ`; `জ্ঞ` as `জ্ + ঞ`. They are conjuncts, not additional independent basic alphabet letters.
- Unicode canonical variants of dotted Bangla letters must be normalised for comparisons. Display text should remain properly shaped with a Bangla font.
- The current handwriting engine's supported path list is separate from the alphabet reference list. Having a letter card does not imply validated stroke tracing for that letter.

### English

- Alphabet lessons teach **letter names and example words**.
- `en-sounds` introduces six useful letter–sound examples with IPA and adult guidance. Its visible instructions ask children to hear the whole example word and practise its first sound with an adult. Its speech text contains the whole example word. Device TTS reading a letter aloud is **not** an isolated phoneme recording.
- `en-blending` uses simple three-letter words. This is an introductory activity; it does not constitute a complete systematic phonics sequence.
- Accent-dependent phonics, precise isolated consonants/short vowels, mouth modelling and a decodable reading sequence need specialist review and appropriate recorded audio before expanding the claim.

## Representation and factual choices

- Families and caregivers can differ. The family lesson focuses on care rather than implying that every child lives with the same set of relatives.
- People with different abilities may see, hear or move differently. Body cards identify familiar functions; they are not a definition of what every body must do.
- Tomato appears in the vegetable/cooking context with an explicit note that botanically it is a fruit.
- Solar-system cards teach eight planets. The Sun is a star; the Moon is Earth's natural satellite.
- Food prices are invented small-number exercises. They are not current market prices or replicas of banknotes.
- Shapes and pictographs are illustrative. A generic bird/flower symbol must not be presented as an accurate illustration of a specific national species. Bangladesh symbol cards therefore use a national-flag cue rather than a misleading species emoji.
- A rectangle is described by four right angles, which also correctly allows a square as a special rectangle. Avoid teaching that a rectangle must always have two long and two short sides.

## Original stories and rights

| ID             | Title                                          | Level | Learning intention                                           |
| -------------- | ---------------------------------------------- | ----: | ------------------------------------------------------------ |
| `story-seed`   | টুকির ছোট্ট বীজ / Tuki’s little seed             |     1 | Care, patience and observation                               |
| `story-turns`  | লাল বলের পালা / Taking turns with the red ball |     1 | Turn-taking and friendship                                   |
| `story-bridge` | কাগজের সেতু / The paper bridge                  |     2 | Trying again and observing a simple experiment with an adult |
| `story-water`  | শেষ ফোঁটার আগে / Before the last drop           |     3 | Noticing waste and responsible action                        |
| `rhyme-colors` | রঙ নিয়ে খেলি / Let’s play with colours         |     1 | Colours and imaginative drawing                              |
| `rhyme-count`  | গুনি আর হাসি / Count and smile                  |     2 | Counting and a positive response to mistakes                 |

All six texts and their English adaptations were originally authored for Tuki's 0.1.0 release and retained with the documented 0.2.0 corrections. The English verses are meaning-aligned adaptations, not word-for-word translations. The colour rhyme now explicitly places its kite in the sky in both languages, matching its comprehension question. See the repository's content/asset licence declaration for reuse terms. No famous poem, competitor story, stock recording or textbook page was copied into this dataset.

## Adding content safely

A lesson follows the exported `Lesson` contract in `src/types.ts`:

- Use a new, stable ASCII ID and assign a subject plus level.
- Supply Bangla/English titles and descriptions, at least three useful cards and three questions.
- Give every card and question a globally unique ID.
- `Question.answer` is a zero-based choice index. The correct answer must exist, and choices must not duplicate after Unicode normalisation.
- Card `spoken` and `spokenEn` are optional. For English subject content, use an English voice even when navigation is in Bangla. For Bangla words, use Bangla audio.
- If recorded audio is added, document speaker permission, asset licence, exact transcript, language/accent, human reviewer and offline-caching status.
- Keep copy plain text; do not insert HTML, tracking URLs or remote embeds into lessons.
- Add tests for the new mathematical relationship or language inventory when the content can be checked deterministically.

## Quality checks and remaining review

`src/content/curriculum.test.ts` checks unique IDs, age/subject coverage, answer-key bounds, duplicated choices, both complete alphabets, all numbers 0–100, selected arithmetic equations/quiz answers, weekday pairing, the planet count and bilingual story structure. Regression checks also cover intact narration phrases, the corrected hygiene/division wording, the rhyme's stated location and accessible descriptions of quiz pictures. Learning-state tests cover wrong-first-then-correct answers, stale/repeated actions and bounded completion. See [QA](QA.md) for executed results rather than treating this test inventory as a pass claim.

These automated checks cannot certify pedagogy, pronunciation, cultural suitability or child comprehension. A native Bangla teacher should review examples and typography; an English early-literacy specialist should review phonics; caregivers/children should try the flows under supervision. Physical-device audio and touch testing belong in the overall release audit. Do not mark those checks passed solely because data-integrity tests pass.

## Prioritised curriculum expansion

1. Professionally reviewed recordings for every exposed audio interaction, with special handling for letter names and phonemes.
2. A reviewed ordered stroke inventory for all Bangla and English characters, separate from free tracing.
3. More short decodable stories and differentiated spelling/reading exercises.
4. Specific flower/bird illustrations and licensed recordings for an animal-sound activity.
5. More curriculum items per skill, item-level spaced practice and teacher feedback from supervised trials.
6. Independent alignment review against the desired Bangladesh/international school curriculum before making any alignment claim.
