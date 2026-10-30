# Contract: AVI frontend tactile desk and review enhancements

## Purpose
Enhance the AVI frontend presentation and interaction layer using the `desk-objects` tactile pattern and single-verb interaction model from the approved `Des1gn` guidelines. This makes saved items, contextual recall, and AI suggestion review immediate, tactile, and accessible without altering storage schemas, categorizer rules, or data contracts.

## Inputs
- User keyboard events: `j` / `k` (or Down/Up arrows) for item navigation, `a` (or Enter) to keep/confirm current suggestion, `x` (or Delete) to skip/reject suggestion, `Cmd+K` / `Ctrl+K` for quick search, `?` to toggle keyboard reference, and `Escape` to close overlays.
- User mouse and touch gestures: clicks on room rail, suggestion action buttons, quick markdown copy, and filter controls.
- Active viewport width and media queries: desktop (>= 1024 px), tablet (>= 640 px), and mobile (390 px); `prefers-reduced-motion`.
- Persisted `AppData`: collections, items, fields with provenance and confidence scores, and theme settings.

## Outputs
- Tactile desk-objects visual styling: warm craft paper cards with subtle paper edges, mono metadata labels, and single ember-orange (`#FF8539`) signal highlights for active/unreviewed states.
- Tangible interaction feedback: stamp-like state transition on suggestion confirmation and clear rejection handling.
- Keyboard-first interaction layer: fast triage of pending items via single keystrokes with visible status affordances.
- Markdown citation copy: one-click action to copy clean Markdown references for notes and links into clipboard.
- Full accessibility: double-ring contrast focus indicators, ARIA live region status for review actions, and instant transitions under `prefers-reduced-motion`.

## Behavior cases (input → expected output)
| # | Input | Expected output | Notes |
|---|-------|------------------|-------|
| 1 | Visitor presses `j` or Down arrow in Review view | Active review selection advances to the next item in the queue, scrolling it into view | Does not trigger if focus is inside an input or textarea |
| 2 | Visitor presses `k` or Up arrow in Review view | Active review selection moves to the previous item in the queue | Wraps cleanly around boundary items |
| 3 | Visitor presses `a` while inspecting an item with pending suggestions | Accepts the active suggestion, applies tactile confirmed visual state, and persists change to SQLite store | Reversible via existing undo behavior |
| 4 | Visitor presses `x` on a rejectable suggested field | Rejects the suggestion, marks field cleared, and updates item | Non-rejectable fields (type/source) remain protected |
| 5 | Visitor clicks "Copy citation" on any saved item | Copies standard markdown link `[Title](url)` or note snippet to clipboard and shows brief confirmation toast | Gracefully handles items without URLs |
| 6 | Visitor toggles or presses `?` | Opens or toggles a concise keyboard shortcuts reference panel with Esc to close | Fully keyboard accessible |
| 7 | User with `prefers-reduced-motion` interacts with cards or review actions | Animations are replaced by instant opacity and state switches without transforms | Adheres to SPECS.md and WCAG 2.1 |
| 8 | Viewport width is 390 px | Top bar collapses cleanly, room selector is thumb-accessible, and cards wrap without horizontal scroll | Preserves all primary actions |

## Edge cases that must be covered
- Keystrokes pressed while typing inside the search input or new save textarea must not trigger global navigation or review actions.
- Rapid successive accept/reject keystrokes must update state deterministically without race conditions.
- Clipboard API unavailable or permission denied in unsecure contexts (falls back to execCommand or clean message).
- Items with missing fields, unusually long titles (> 200 chars), or empty notes.
- Empty review queue (displays calm zero-state with shortcut to return to room).

## Explicitly out of scope
- Changing the SQLite database schema or categoriser pipeline logic.
- Adding third-party tracking, fonts from external CDNs, or heavy 3D rendering engines.
- Generic design system tropes (indigo gradients, blob shapes, generic hero banners).

## Status
- [x] Drafted
- [ ] Reviewed by a human
- [x] Implementation matches this contract
- [ ] Golden tests exist for every behavior case above
