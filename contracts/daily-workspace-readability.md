# Contract: Daily workspace readability

## Purpose
Make the existing AVI sketchbook comfortable to use daily on phones and computers. This first pass changes presentation only; customization and online accounts require separate contracts.

## Inputs
- Existing Desk, Review, Library, Ask, capture, menus, and dialogs.
- Viewports from 320 px to 1440 px, keyboard navigation, 200% zoom, reduced motion.
- Existing records, including long titles, URLs, missing metadata, and empty results.

## Outputs
- The same graphite sketchbook with readable content and reachable actions.
- Existing storage, capture, search, and review behavior preserved.

## Behavior cases (input → expected output)
| # | Input | Expected output | Notes |
|---|-------|------------------|-------|
| 1 | Open any primary view | Body text, inputs, and action labels use Figtree at least 16 px with comfortable line spacing | Sketch and handwriting remain decorative accents |
| 2 | Read saved content and status labels | Text has at least 4.5:1 contrast against its rendered background | Include texture and transparent layers in inspection |
| 3 | Open at 320, 390, 768, or 1440 px | Content reflows without page-level horizontal overflow; navigation and capture remain reachable | Do not conceal overflow as a substitute for fixing layout |
| 4 | Use primary controls on a phone | Tap targets are at least 44 by 44 px; menus and dialogs fit the viewport | Include close and remove controls |
| 5 | Browse a long title, URL, or note | Text wraps and details remain available without overlapping actions. Long note descriptions and saved-context text show at most four lines initially, with Show more / Show less expanding in place; short text needs no toggle. Library rows show compact previews and retain the existing adjacent detail panel. | User requested inline disclosure on 2026-10-24; never truncate stored content or navigate to another page to expand. Use actual saved records for integration checks. |
| 6 | Navigate by keyboard or zoom to 200% | Focus remains visible and controls stay reachable | Preserve existing semantics |
| 7 | Enable reduced motion | Nonessential motion is suppressed | Preserve the existing preference |
| 8 | Save, search, review, and reload | Existing record behavior remains intact | Report unavailable services honestly |

## Edge cases that must be covered
- Empty archive, missing optional fields, failed save, and unavailable categoriser.
- Narrow screen with a menu, keyboard, or dialog open.
- Font download failure and very long unbroken content.
- Inline disclosure remains keyboard operable, exposes its expanded state, and adapts when the viewport or text changes. Reading or expanding a note never writes to the archive.

## Explicitly out of scope
- Backend/schema changes, AI policy changes, accounts, sync, public sharing, or arbitrary user code.
- Replacing the sketchbook with the older orange craft-paper design.
- Deploying or pushing to GitHub during judging.

## Design brief
1. AVI is a personal daily workspace for capturing and retrieving useful material.
2. The move is a working sketchbook: the capture pad and real saved studies are the interface.
3. Show actual archive records and honest empty, pending, and error states.
4. Keep grey paper and graphite marks; active controls use darker graphite.
5. Cabin Sketch for display, Figtree for reading and controls; Reenie Beanie only for short annotations and Cutive Mono sparingly for metadata.

## References inspected
- `/mnt/h3r0/Downloads/Des1gn/Design/undefault/AGENT-RULES.md`
- `/mnt/h3r0/Downloads/Des1gn/Design/undefault/LESSONS.md`: desk-objects, specimen-board, archive-list-home.
- `/mnt/h3r0/Downloads/Des1gn/Designs/claude-sketchbook/index.html`: existing palette and type system.
- `/mnt/h3r0/Downloads/Des1gn/Designs/claude-scrapbook/index.html`: separation of expressive decoration and readable body type.

## Status
- [x] Drafted
- [x] Reviewed by a human (approved in this session on 2026-10-23)
- [ ] Implementation matches this contract
- [ ] Golden tests exist for every behavior case above
