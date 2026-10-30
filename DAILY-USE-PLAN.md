# AVI daily-use direction

Proposed direction: a customizable personal workspace for things worth keeping and returning to. Preserve the sketchbook identity while giving people control over organization and presentation. This is a planning document, not a claim that these features exist.

## Delivery order
1. Readability: implement the reviewed readability contract, inspect all four views on phone and desktop, then run a separate adversarial review and real-record integration checks.
2. Trustworthy everyday use: verify capture, reload, attachment persistence, edit/delete/undo, failed saves, export and recovery. Record each discovered bug with a permanent golden regression case.
3. Personal customization: editable rooms and tags, pinned items, saved filters, list/grid choice, adjustable density and text size. Settings persist and reset without deleting content. Draft behavior contracts before implementation.
4. Flexible organization: custom fields, reusable room templates, ordering and optional sections. Start with simple defaults; expose advanced options only when requested. Define import/export and migration behavior first.
5. Web access: decide private accounts and device sync versus public sharing. Specify ownership, isolated user data, attachment access, recovery, sync conflicts, and permission behavior before enabling multi-user access. The current local archive is not evidence of multi-user readiness.
6. Optional sharing: explicitly publish selected collections or templates, with private content excluded by default and clear revoke behavior. Scope depends on the user's answer.

## Daily loop
Capture something quickly, put it in a room or leave it unfiled, find it later, and reuse it in actual work. Measure success with real personal records rather than a larger demonstration dataset.

## Customization principle
Let people customize their workflow, organization, and appearance without needing to configure the app before their first save. Keep accessible defaults and a reset path. Arbitrary JavaScript/plugins require a separate design and are not implied by appearance customization.

## Current inspection findings
- Main UI is `app/sketchbook-page.tsx`; sketchbook rules start late in `app/recall-desk.css` alongside older presentation rules.
- Approved sketchbook integration contract preserves graphite paper and existing store behavior.
- An unreviewed frontend-enhancements contract proposes a conflicting orange craft-paper treatment; do not use it to override the approved sketchbook direction.
- Several metadata styles are 11–12 px; navigation and feedback use handwriting. Browser inspection is still needed to establish rendered failures.
- No root `tests/golden/` directory was present at inspection. Categoriser tests exist separately.
- Existing uncommitted edits predate this work; preserve them and exclude them from new commits.
- Installed dependency symlinks reference the previous Windows checkout. Local preview startup needs environment repair before visual validation.

## Local-only workflow
No pushes or deployments during judging. Local commits may include only reviewed work from this task. Do not fold pre-existing edits into those commits.
