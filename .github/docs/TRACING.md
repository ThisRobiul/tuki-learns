# Writing and drawing: implementation, limits and verification

Release: 0.2.0. The two studios run entirely in the browser. No handwriting or artwork is sent to a server. The [0.2.0 audit](AUDIT-0.2.0.md) describes implementation fixes; [QA](QA.md) records current measured verification.

## Writing coverage

| Mode              | Available characters                                               | Actual behaviour                                                                                                       | Accuracy claim                                                       |
| ----------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Uppercase English | A–Z, all 26                                                        | Authored centre-line paths, one stroke at a time, start/end markers, directional demonstration and geometry validation | A stroke is accepted only if it meets the checks below               |
| English digits    | 0–9, all 10                                                        | The same ordered guide engine                                                                                          | The same geometry checks                                             |
| Bangla            | 11 vowels + 39 traditional consonant-set entries, including ৎ ং ঃ ঁ | Large pale font sample, free tracing with pen/eraser/undo/redo                                                         | **Unscored practice; no automatic handwriting correctness judgment** |
| Lowercase English | a–z, all 26                                                        | Font sample and free tracing                                                                                           | **Unscored practice**                                                |
| Bangla digits     | ০–৯, all 10                                                        | Font sample and free tracing                                                                                           | **Unscored practice**                                                |
| Free writing      | Blank guide-lined board                                            | Free writing, all tools                                                                                                | **Unscored practice**                                                |

The UI explicitly describes this distinction in both languages. There are no fabricated stroke-order checks for Bangla. Guides are original authored paths, not a national handwriting standard or an expert-reviewed handwriting curriculum. They are a practice aid. A Bengali educator should review future Bangla stroke paths before scored validation is enabled.

Unscored practice identifiers encode NFC-normalized character codepoints in ASCII so Bengali characters survive the progress repository’s validation on reload. Unscored completions emit `correct: 0, total: 0`. The parent progress layer must not convert these into a 100% accuracy score. Guided completion counts validated strokes, including strokes accepted after retries. For example, A can record 3/3 validated strokes after an earlier reversed stroke was rejected. This is not first-attempt accuracy or professional/school-assessed handwriting mastery.

## What the validator checks

Pointer coordinates are mapped from the SVG's actual displayed rectangle to a fixed 320 × 320 guide coordinate space. The checks therefore use the same units on a small phone and a desktop display; they do not mix CSS pixels with device pixels.

1. The input must include a meaningful amount of movement.
2. It must start close to the green start point and end close to the orange endpoint.
3. At least 80% of resampled drawn points must lie within the age-dependent corridor around the guide.
4. At least 78% of the guide must be covered by the drawing. Joining the endpoints of a curved character with a straight shortcut does not pass.
5. Movement is compared to the local tangent of the guide. More than 30% backwards directional travel rejects a stroke, including a closed O drawn in reverse.
6. Only the current stroke is accepted. A rejected attempt leaves the current step unchanged and gives a friendly, specific instruction.

Corridors are 25 normalized units at level 1, 21 at level 2 and 18 at level 3. These are usability choices, not validated clinical or educational thresholds. The geometry may reject an alternative perfectly valid handwriting style; this is why the UI asks children to follow the displayed guide rather than claiming universal handwriting recognition.

The engine uses resampling, nearest-path distance, coverage and tangent direction. It is not OCR, machine learning, pressure recognition or a clinical motor assessment. It does not detect every possible scribble, classify arbitrary writing or verify unscripted words. Genuine child/educator testing remains necessary.

### Pointer, history and accessibility behaviour

- Single active pointer with capture; cancellation discards the unfinished stroke.
- SVG rendering is resolution independent. Pointer input maps through the actual responsive rectangle.
- Ordered guide steps remain consistent after Undo and Redo. A new stroke removes the old redo branch.
- Erasing uses masks on the ink only. It preserves the grid and pale glyph beneath it.
- The show-stroke animation respects the browser's reduced-motion preference.
- All character choices and tools have accessible labels, visible focus, and keyboard-selectable controls. Actual freehand writing still requires a pointer, touch or stylus; full keyboard handwriting is not implemented.

## Drawing studio

Three actual modes are implemented:

- **Free drawing:** brush, fine pencil, alpha eraser, circle/ellipse, rectangle and triangle tools, custom colour, brush width, bounded Undo/Redo, local save and PNG export.
- **Colouring book:** three original closed-line scenes (flower, house and cat), the same drawing tools, and a bucket using a bounded scanline flood-fill algorithm. The visible outline is included in the fill mask and redrawn over colour so ordinary erasing does not destroy the current template.
- **Step-by-step drawing:** five original construction steps per scene, bilingual instructions, and faint guides. The exported picture omits these step guides, retaining the child's drawing.

The working image is 800 × 600, scaled responsively without changing backing-store coordinates. Pointer positions are calculated from the displayed rectangle; drawing does not shift when CSS sizing or device-pixel ratio changes. A cancelled pointer restores the canvas to its pre-stroke snapshot. Shapes preview against that same snapshot, so moving a shape does not leave copies behind.

History stores at most 12 RGBA snapshots (approximately 23 MB of raw image memory at this resolution). Redo history is discarded when a different action is drawn after Undo. When old snapshots are trimmed, Undo still correctly recognises that the oldest retained canvas may contain artwork; it does not disable saving merely because the history cursor reaches zero.

### Gallery and exports

The local gallery stores up to six PNG images under `tuki-artwork-v1`. All profiles using the same browser and site share this gallery. A full gallery never automatically deletes the oldest image: saving a new picture requires the user to explicitly delete an unwanted entry first, or download the current picture instead. Downloading does not delete a saved entry. Editing an existing saved picture can update that entry without consuming another slot.

The app validates gallery entries, PNG signatures, image dimensions and size before accepting stored images. Saves catch unavailable-storage and quota errors and preserve the open drawing. Version checks reject overwriting a saved picture that changed in another tab; where supported, Web Locks serialize gallery writes across tabs. A single local PNG is capped below 3,000,000 data-URL characters consistently on read and write. These safeguards do not make browser storage guaranteed durable storage.

Clearing browser/site data removes this gallery. Progress JSON backups do not include artwork; the UI tells parents/children to download favourites separately. There is no cloud sync or private gallery per profile. Gallery images can be reopened for more drawing; loaded exports are flattened. A loaded colouring picture therefore does not keep separate editable outline layers. Current unsaved work must be saved or explicitly discarded before opening another gallery item.

Download uses a generated Blob URL and a local anchor, then revokes that URL. No uploaded user images, external images, remote image processing or analytics are involved. New page/template actions ask before clearing current work. The gallery and clear dialogs trap keyboard focus, support Escape and restore focus when closed.

## Audio integration

`src/features/studio/audioPhrases.ts` exports the 20 finite bilingual phrases spoken by the writing studio. The root audio service supplies the available native/offline playback. The studio does not imply that synthetic speech has been human-recorded or professionally voice-reviewed. Drawing instructions remain visible text; drawing does not require audio to work.

## Verification and historical evidence

Current whole-project and studio regression results are recorded in [QA](QA.md). Desktop and constrained browser viewport observations are distinct from physical Android/iOS, touch/stylus and assistive-technology acceptance. The [0.2.0 audit](AUDIT-0.2.0.md) identifies the changed behaviours and remaining checks.

### Historical 0.1.0 module check

Command: `npm test -- --run src/features/studio/studio-progress.test.ts src/features/studio/tracing.test.ts`

Recorded result for the original 0.1.0 module: **25 tests passed**. Those tests covered full guide availability, acceptance of the authored paths, incomplete inputs, reversed lines and closed loops, curved-path shortcut rejection, reasonable small positional error, normalized/clamped pointer coordinates, enclosed flood-fill boundaries, no-op/invalid fill requests, history branching/capping, safe colour parsing, Bengali practice identifiers surviving real progress serialization/parsing, canonical Unicode stability, and timestamp artwork ID persistence. This historical count is not the current release's test total.

Use the current QA report for the final whole-app typecheck, regression suite and browser results. A historical module-development check does not establish that the revised release passed those checks.

Not represented by those unit results: real-child usability, physical stylus pressure, real Android/iOS touch hardware, assistive-technology testing, visual correctness across every browser, and professional Bengali handwriting pedagogy. The final app QA report records any browser checks performed separately.
