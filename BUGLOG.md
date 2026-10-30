# Bug Log

Every entry requires a permanent golden regression before it is resolved.

## 2026-10-24 — Turbopack cannot write production output on the mounted workspace
- **Symptom:** After compilation starts, `next build` panics with `Operation not permitted` while replacing generated files under `.next/build/chunks`.
- **Root cause:** Turbopack's output-write strategy is incompatible with this repository's Windows-backed 9p mount, even with a newly created `.next` directory.
- **Stage/module:** Frontend production build command, `package.json`.
- **Regression case added:** `tests/golden/build-filesystem-compatibility.test.mjs` — case BUILD-01.
- **Status:** open

## 2026-10-24 — Production build requires Google Fonts network access
- **Symptom:** `next build` fails when it cannot reach `fonts.googleapis.com`, preventing the app from starting in an offline or restricted environment.
- **Root cause:** The root layout imports four faces from `next/font/google`; Next.js downloads those files at build time even though the browser later serves them locally.
- **Stage/module:** Frontend production build, `app/layout.tsx` font loading.
- **Regression case added:** `tests/golden/font-self-hosting.test.mjs` — case FONT-01.
- **Status:** verified

## 2026-10-23 — Small menu metadata survives readability overrides
- **Symptom:** The existing menu count rule sets metadata to 13px while the approved readability contract requires at least 16px.
- **Root cause:** `.menu-content button .font-type` has higher specificity than the new general metadata rule, so its 13px size survives. Confirmed by CSS cascade review; the corrected rule passes rendered browser verification.
- **Stage/module:** Frontend CSS cascade, room/tools menus.
- **Regression case added:** `tests/golden/daily-workspace-readability.test.mjs` — case READ-02.
- **Status:** verified (2026-10-24, isolated archive browser preview)

## 2026-10-23 — New-room modal lacks keyboard focus management
- **Symptom:** Opening the new-room modal leaves focus outside its room-name input; the original implementation did not handle Tab containment or Escape dismissal/trigger restoration. READ-08 reproduced the opening-focus failure in the browser before the fix.
- **Root cause:** The dialog was conditionally rendered with `aria-modal` but had no focus lifecycle or keyboard handler. The fix transfers focus, contains Tab navigation, and restores the originating trigger after dismissal.
- **Stage/module:** Frontend interaction, new-room dialog.
- **Regression case added:** `tests/golden/daily-workspace-readability.test.mjs` — case READ-08.
- **Status:** verified (2026-10-24, READ-08 passed for room and tools triggers)

## 2026-10-23 — Empty-state instructions retain handwriting
- **Symptom:** Empty Library search and unselected item-detail instructions remain in the handwriting face rather than the reading face.
- **Root cause:** The functional `.font-hand` override targeted selected element types but excluded the `div` elements used by `.index-empty` and `.detail-empty`. The explicit empty-state override passes rendered browser verification.
- **Stage/module:** Frontend typography, Library empty states.
- **Regression case added:** `tests/golden/daily-workspace-readability.test.mjs` — case READ-03.
- **Status:** verified (2026-10-24, empty search and unselected detail text)

## 2026-10-24 — Persistence integration expects a trailing newline removed by capture
- **Symptom:** READ-09 times out waiting for the captured daily-use plan even though the disposable SQLite archive contains the new note.
- **Root cause:** The test constructs content from DAILY-USE-PLAN.md including its final newline. Both handleCapture and the store capture action trim input. The expected text is 3251 characters; the persisted text is 3250 and exactly equals the trimmed expectation.
- **Stage/module:** Golden persistence test input/expected-output boundary, tests/golden/daily-workspace-persistence.test.mjs.
- **Regression case added:** Existing `tests/golden/daily-workspace-persistence.test.mjs` — case READ-09 reproduces the mismatch; no frozen case was modified.
- **Status:** open — proposed correction is to trim the constructed test content before submission and comparison; requires human approval under AGENTS.md rule 3.

## 2026-10-24 — Long saved notes overwhelm browsing cards and Library rows
- **Symptom:** The actual captured daily-use plan displays thousands of characters in its Untitled note card, making browsing require scrolling through the full document.
- **Root cause:** The presentation boundary falls back from an absent summary to the complete raw note, and the card and detail paragraphs render it without a bounded preview. Library readability styles also removed the previous clipping without supplying a compact multiline preview.
- **Stage/module:** Frontend saved-record presentation, `app/sketchbook-page.tsx` and `app/sketchbook-readability.css`.
- **Regression case added:** `tests/golden/long-note-disclosure.test.mjs` — NOTE-01, NOTE-02, NOTE-03; real saved document, inline disclosure, keyboard, viewport resize, Library, and archive integrity.
- **Status:** open — awaiting adversarial browser verification of the compact preview and inline disclosure.

## 2026-10-24 — Expanding a long note rotates the card beyond the phone viewport
- **Symptom:** Adversarial browser checks measured document widths of 330px at a 320px viewport and 397px at a 390px viewport after expanding the actual 3250-character daily-use plan.
- **Root cause:** The sketchbook card retains its -0.8-degree rotation while expanding to roughly 3000px tall; its transformed corners extend beyond the available horizontal space.
- **Stage/module:** Frontend expanded card layout, `app/sketchbook-readability.css`.
- **Regression case added:** `tests/golden/long-note-disclosure.test.mjs` — NOTE-01 at 320px and 390px, and NOTE-02 resize checks.
- **Status:** open — awaiting verification of expanded-card rotation removal.

## 2026-10-24 — Collapsing a long note can leave its control above the visible viewport
- **Symptom:** Pointer inspection found that returning from the bottom of an expanded note to its compact preview can leave the note outside the current viewport.
- **Root cause:** Collapsing removes thousands of pixels of content without restoring the position of the focused disclosure control.
- **Stage/module:** Frontend disclosure focus and scroll handling, `ExpandableText` in `app/sketchbook-page.tsx`.
- **Regression case added:** `tests/golden/long-note-disclosure.test.mjs` — NOTE-01 keyboard collapse and NOTE-02 pointer collapse after resize require the control to remain visible.
- **Status:** open — awaiting verification of focused-toggle scroll restoration.
