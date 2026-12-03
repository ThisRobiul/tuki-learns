# Tuki 0.3.0 browser verification notes

Date: 2 December 2026. This is observed UI evidence, separate from automated test results and audio acceptance. No application source was modified during this QA task.

## Builds and environment

| Pass                   | Actual preview                         | Observed entry bundle                     | Environment                                                                          |
| ---------------------- | -------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------ |
| Desktop journeys       | `http://127.0.0.1:4173/`               | `assets/index-BKhBOX_5.js`                | Cloud Chrome, 1363 × 936 CSS viewport; document width 1348 with scrollbar            |
| Narrow-layout journeys | `http://127.0.0.1:4173/qa-mobile.html` | `assets/index-5pkiYKGJ.js` in both frames | Same browser, preview-only iframes with actual 320 and 390 CSS-pixel viewport widths |

The full SHA-256 values for the bundles, entry HTML, service worker and screenshots are in [qa-browser-0.3.0-evidence.json](qa-browser-0.3.0-evidence.json). The desktop and narrow passes deliberately retain separate build identities. The preview-only mobile harness is not part of the application repository or release.

The newer build first showed an update banner. The update confirmation was completed, then the harness was reloaded so both frames loaded the new bundle. The already-loaded 390 frame had initially retained the older script; it was not counted as a new-build check until its script changed.

## Desktop observations

| Journey              | Observed outcome                                                                                                                                                                                                             |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home discovery       | Animals card opened `#/explore/animals`.                                                                                                                                                                                     |
| Global word search   | Searching চোখ returned Eye; selecting it opened `#/explore/body/vocab-body-eye` and its bilingual card.                                                                                                                      |
| Explorer search      | Searching বিড়াল while in Body found Cat and Squirrel, the latter through the shared Bengali substring. Selecting Cat changed to Animals and focused the relevant heading.                                                    |
| Body                 | All 24 named word controls were exposed. Front eye selection, back view, tooth/mouth detail and tongue hotspot were exercised. An attempted exhaustive 24-selection sequence was interrupted and is not claimed as complete. |
| Wrong-answer history | Choosing Bear for Cow disabled that wrong option. Learn → Practice retained the same question and disabled wrong option. Switching the interface from Bengali to English retained the prompt, direction and mistake.         |
| Practice completion  | Six English-to-Bengali Animals questions were completed with one initial mistake. The result correctly displayed 5/6 first-try matches and saved completion.                                                                 |
| Parent report        | Animals · Word match showed 5/6 and one completed attempt. Practice again returned to the Animals explorer.                                                                                                                  |
| Reverse direction    | Bengali-to-English Birds practice displayed চড়ুই with English choices. Changing the interface from English to Bengali preserved that direction and prompt.                                                                    |
| Real-call controls   | Cow, Goat, Cat, Dog, Duck, Chicken and Rooster controls were each clicked. No visible app error or app-origin console error was observed; this is not an auditory quality judgment.                                          |
| Layout/console       | No horizontal document overflow in the observed desktop states. Captured warning/error logs contained no app-origin errors; browser-extension metadata errors were excluded.                                                 |

### Parent-report wording found during the earlier pass

Explorer vocabulary matching appeared under **Lesson quizzes** and contributed to the **Our wonderful world** lesson-quiz percentage. The parent agent subsequently changed the labels to **Lessons & vocabulary / পাঠ ও শব্দচর্চা** and rebuilt. The desktop parent screenshot is evidence of the earlier build, not a screenshot of that corrected wording. This report does not claim a separate visual recheck of the parent label.

In-page category/card selections still do not automatically rewrite the hash. Explicit category/item deep links work, but copying an unchanged address after local selections can reopen the previous route. This remains a documented navigation limitation.

## 320- and 390-pixel iframe checks

These are real CSS media-query/layout checks inside fixed-width browser iframes. They do not emulate a physical phone, a touch digitizer, a mobile browser engine or an on-screen keyboard.

| State                        | `innerWidth` | Document `clientWidth` | Document `scrollWidth` | Horizontal overflow |
| ---------------------------- | -----------: | ---------------------: | ---------------------: | ------------------: |
| Body at 320                  |          320 |                    305 |                    305 |                   0 |
| Menu open at 320             |          320 |                    305 |                    305 |                   0 |
| Category index at 320        |          320 |                    305 |                    305 |                   0 |
| Hand hotspot selected at 320 |          320 |                    305 |                    305 |                   0 |
| Home at 390                  |          390 |                    375 |                    375 |                   0 |
| Animals at 390               |          390 |                    375 |                    375 |                   0 |
| Menu open at 390             |          390 |                    375 |                    375 |                   0 |
| Menu closed at 390           |          390 |                    375 |                    375 |                   0 |

The 15-pixel difference is the browser's vertical scrollbar. Body `scrollWidth` matched the same document widths in all eight states.

At 320, the menu opened with focus on its close control. Choosing the dictionary closed the drawer and opened the category index; choosing Body displayed the body explorer. Clicking the Hand hotspot selected হাত / Hand, changed the counter to 14/24 and marked the matching word selected. At 390, the home Animals card opened its category. The drawer opened with close-control focus, and closing it restored focus to the menu opener.

No app-origin warning/error appeared in the captured logs for these checks. A full-page screenshot request timed out; the supported viewport screenshot retry succeeded. No DOM style mutation or undocumented resize API was used.

![320- and 390-pixel iframe layout checks](screenshots/v0.3-mobile-frames-320-390.jpg)

## Screenshots

The earlier desktop build produced these captures:

- [Home](screenshots/v0.3-home-desktop.jpg)
- [Body: eye/front](screenshots/v0.3-body-eye-desktop.jpg)
- [Body: back](screenshots/v0.3-body-back-desktop.jpg)
- [Body: mouth detail](screenshots/v0.3-body-mouth-desktop.jpg)
- [Practice after switching interface language](screenshots/v0.3-practice-preserved-desktop.jpg)
- [Completed 5/6 practice result](screenshots/v0.3-practice-result-desktop.jpg)
- [Parent overview before wording correction](screenshots/v0.3-parent-result-desktop.jpg)
- [Reverse-direction practice](screenshots/v0.3-reverse-practice-desktop.jpg)

The composite above belongs to the later `index-5pkiYKGJ.js` build. Exact screenshot dimensions and hashes are in the evidence JSON.

## Limits

The previews intentionally retained old narration before final voice selection. Missing new vocabulary narration was a known preparation state, not an unexpected regression. This pass does not certify natural pronunciation, human narration, the candidate voice pack, packed-audio delivery, offline eviction recovery, physical Android/iOS behavior, stylus input or screen-reader compatibility. Those need their own relevant evidence. Browser observations do not establish a GitHub push or public deployment.
