# Content, illustration, audio and third-party licences

**Project:** Tuki / টুকি · **Release:** 0.2.0 · **Date:** 2 December 2026

This file separates the licences for program code, original educational material, original visual work and third-party resources. It does not change an upstream dependency's licence.

## Project licence declaration

Except for the third-party items explicitly identified below:

- **Program code, build scripts and tests:** MIT; see the repository root `LICENSE`.
- **Original lesson text, quiz wording, stories, rhymes, translations and narration transcripts:** [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/).
- **Original Tuki mascot, educational illustrations, drawing templates and rendered branding assets:** CC BY 4.0. The React/Canvas scaffolding that renders these assets remains MIT; the original artistic content has this content licence.
- **Project-created prerecorded synthetic narration:** CC BY 4.0 for the transcript and output rights the project controls. These are synthetic readings of original project text, not copied third-party recordings or a human voice performance.

Attribution party: **Robiul Islam and the Tuki contributors**. Original material in this release was created with AI assistance. This declaration covers the rights the project can license; it does not assert exclusive rights over facts, alphabet symbols, numbers, short ordinary phrases or every AI-generated element.

CC BY 4.0 permits sharing and adaptation, including commercial reuse, subject to its terms. Give appropriate credit, link the licence and indicate changes. The [official legal code](https://creativecommons.org/licenses/by/4.0/legalcode.en) governs; this short description does not replace it.

Suggested attribution:

> Tuki learning content and original artwork — Robiul Islam and the Tuki contributors, 2026. Licensed under CC BY 4.0: https://creativecommons.org/licenses/by/4.0/. Adaptations: describe your changes.

When redistributing a fork, add the source repository URL that you actually used to that attribution. Do not imply that the original authors endorse the adaptation.

## Asset and provenance register

| Material                            | Location                           | Origin                                                                            | Licence / reuse boundary                                                                                             |
| ----------------------------------- | ---------------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Lessons, questions and translations | `src/content/curriculum.ts`        | Newly authored for this project                                                   | CC BY 4.0; factual source references are in `RESEARCH.md`                                                            |
| Four stories and two rhymes         | `src/content/curriculum.ts`        | Newly authored Bangla texts and English adaptations                               | CC BY 4.0; no famous poem or competitor story was imported                                                           |
| Mascot and subject artwork          | `src/components/Artwork.tsx`       | Original SVG composition                                                          | Artistic content CC BY 4.0; component logic MIT                                                                      |
| Game illustrations                  | `src/features/games/GameArt.tsx`   | Original SVG composition                                                          | Artistic content CC BY 4.0; component logic MIT                                                                      |
| Colouring/drawing outlines          | `src/features/studio/templates.ts` | Original Canvas paths for flower, house and cat                                   | Artistic content CC BY 4.0; program logic MIT                                                                        |
| Stroke-guide coordinates            | `src/features/studio/tracing.ts`   | Original authored geometry for this app                                           | MIT; no third-party handwriting font/path dataset is embedded                                                        |
| Noto Sans and Noto Sans Bengali     | `public/fonts/`                    | Google Noto fonts; included copyright/licence record                              | SIL Open Font License 1.1; retain `public/fonts/NOTO-LICENSE.txt`                                                    |
| Lucide interface icons              | `lucide-react` dependency          | Lucide contributors; package also records Feather provenance                      | ISC and the package's included notices; exact installed-package notice copied to `docs/LUCIDE_LICENSE.txt`           |
| Unicode emoji characters            | Literal text in the source         | Unicode characters rendered by the user's system/browser                          | No emoji-font file is bundled; the project does not claim ownership of a platform's glyph designs                    |
| Synthesised spoken clips and index  | `public/audio/`                    | Original project transcript rendered at build time with eSpeak and encoded to MP3 | Project-controlled output/transcript rights CC BY 4.0; synthesis-tool licensing described below                      |
| Runtime speech                      | Browser/device speech service      | User's available local voice by default                                           | No voice engine or voice recording is redistributed; a separately enabled remote voice can have its provider's terms |
| Success sound                       | `src/core/audio.ts`                | Procedurally generated oscillator tones                                           | Original program logic MIT; no sampled sound recording                                                               |

Screenshots may include system-rendered emoji or third-party font/icon glyphs. A screenshot being newly captured does not transfer ownership of those underlying designs. Credit third-party resources when redistributing the project or its documentation.

## Synthetic speech provenance

The fallback audio is generated from the project's own narration text. It is **synthetic speech**, not a professional child narrator and not a native-teacher pronunciation signoff. In particular, English letter names and whole example words must not be described as verified isolated-phoneme recordings.

[eSpeak's official licence page](https://espeak.sourceforge.net/license.html) identifies the synthesis program as GNU GPL v3. The GPL's output rule distinguishes running the program from distributing a covered derivative of its code. This release ships prerecorded speech files, not the eSpeak executable, source tree or voice-data binary. Do not silently add a browser eSpeak/WASM engine under this output-only attribution: distributing that program would require a fresh dependency and licence review.

The build/release record should retain:

1. Actual synthesis engine name and version.
2. Voice identifiers, speaking rate and relevant synthesis flags.
3. Encoding tool/version and MP3 parameters.
4. Exact phrase-to-file mapping and language, represented by the generated audio manifest.
5. Whether a clip was generated, replaced or manually reviewed.

The source transcripts live in the curriculum, game phrase catalogue and studio phrase catalogue. The 0.2.0 catalogue contains **1,129 distinct synthetic clips**. Its generation pass created **163 new clips** and removed **93 obsolete clips**; the retained MP3 files total **21,525,919 bytes**. These asset measurements do not establish pronunciation quality. Exact generation settings and phrase-to-file mappings are recorded in `public/audio/build-info.json` and `public/audio/manifest.json`; the release's executed checks are recorded in `docs/QA.md`.

Retain encoding-tool/version details and replacement history when regenerating. Original content introduced in 0.1.0 remains under the same content licence after the 0.2.0 corrections. No permission to imitate an identifiable real person's voice is granted or implied. The release audit is recorded in `docs/AUDIT-0.2.0.md` in the source package.

## Fonts and icons

The [SIL Open Font License](https://openfontlicense.org/open-font-license-official-text/) governs the Noto files, including retention of their copyright/licence notices and any applicable reserved-name requirements. It does not make the rest of the application OFL-licensed. Do not relabel the font files as MIT or CC BY.

Lucide's official [licence](https://github.com/lucide-icons/lucide/blob/main/LICENSE) and the notice supplied in the installed package govern its icons. Keep `docs/LUCIDE_LICENSE.txt` with redistributions. The installed version's notice identifies the relevant Feather and Lucide contributors; use that exact notice rather than guessing copyright years from the current website.

## Branding and external references

“Tuki / টুকি” is the working project identity. **No trademark search, registration or clearance is claimed.** A copyright/content licence does not grant trademark rights or imply availability of a brand/domain. The [Creative Commons FAQ](https://creativecommons.org/faq/) distinguishes copyright licensing from trademark and other rights.

Competitor names and source links in the research document identify the products reviewed. Their logos, mascots, app screenshots, source code, stories and audio have not been imported into this application. Referenced organisations do not endorse this project.

## Contributions and replacements

Contributors should submit code under MIT and their original educational/visual/audio work under the content licence stated above, while retaining any declared third-party exceptions. For a contributed recording, include speaker consent, exact transcript, language/accent, source and licence. For stock illustrations or recordings, preserve the source-specific licence and attribution instead of overwriting them with CC BY.

The learning material and software are offered without a guarantee of educational outcomes. Human teaching, pronunciation, accessibility and child-usability review statuses are reported separately in `QA.md`; no professional approval is implied by this licence record.

## 0.3.0 development additions

The 164 new bilingual vocabulary entries and their original facts/translations in `src/content/vocabulary.ts` retain the project's CC BY 4.0 content terms. The original Body Explorer illustrations in `src/features/explore/BodyMap.tsx` are CC BY 4.0; interaction code remains MIT.

Seven genuine animal-call recordings in `public/sounds/` are third-party **CC0** recordings from BigSoundBank, by Joseph SARDIN and Denis Chardonnet. Exact source pages, authors, hashes and durations are retained in `public/sounds/credits.json`; do not label these as project-created sounds.

Human speech candidates from Wikimedia/Lingua Libre retain each recording's **CC0 or CC BY-SA 4.0** terms. The recording importer preserves per-file author, source revision, license and modification notices. Do not relabel ShareAlike recordings as MIT or ordinary CC BY. They have not yet been installed in the main audio manifest at this development checkpoint.

The historical neural generation results described in `VOICE-0.3.0.md` remain candidates, not an approved voice replacement. On 3 December 2026 the user approved a separate 31-second Google AI Studio / Fola sample; its complete pack has not been acquired or integrated. The sample’s generation settings and scope are recorded in `VOICE_STATUS.md`; approval does not extend to all narration or establish a license for an as-yet unacquired pack. The current `public/audio` still contains the historical 0.2.0 speech pack. The final release must update this register, deployed notices and coverage/review evidence together with the selected audio.
