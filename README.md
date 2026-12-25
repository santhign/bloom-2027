# Bloom 2027 — Phase 7 release candidate

Run from this directory:

    python3 -m http.server 8080 --bind 0.0.0.0

Open http://localhost:8080/. No installation or build is required. Keep the same browser profile, protocol, hostname and port to retain local storage.

## Features
- Personal vision board, responsive layout and favicon.
- Six editable visions, milestone management, dates and completion tracking.
- Living garden, with equal-weight vision progress and separate milestone progress.
- Monthly reflections: save one editable entry for each month of 2027, with three prompts and a saved-month indicator. Changing month or leaving the page with an unsaved draft prompts for confirmation.
- Export and import JSON backups. Phase 6 produces version 2 backups, including reflections. Version 1 backups replace visions and milestones only, leaving reflections intact. Version 2 replaces all three data sets. Existing storage keys are unchanged.
- All data stays in browser local storage; there is no server sync. Keep backups private and never publish private reflections.

## Deployment
GitHub Pages can serve the project directory directly. Obtain permission for family likenesses before public deployment.

## Phase 7 release candidate
- Improved garden flower variety, growth stages and separate vision/milestone/full-bloom metrics.
- More accessible navigation, mobile styling, larger milestone controls, and a printable vision board.
- Fictional sample data is available as assets/sample-backup.json or via My data. It includes 20 milestones and 12 fictional reflections. Import intentionally replaces current data; export yours first. Sample entries are never automatically loaded.
- No new storage keys; Phase 6 data and backups remain compatible.

### Verification
Run `node tests/storage.test.cjs` and `node tests/release.test.cjs`. These check round trips, validation, previous backup compatibility, demo data, garden calculations and growth stages. Manual desktop/mobile browser checks and printing remain necessary before submission.

### Deployment checklist
1. Test locally with the supplied sample backup, including page reload and server restart on the same origin.
2. Confirm family consent for the personal board image; do not include private backups in a public repository.
3. Make a public GitHub repository and copy the CONTENTS of this directory to its root.
4. In the repository Settings → Pages, select Deploy from a branch, then main and / (root), and save.
5. Open the published HTTPS URL and test import/export, reload, and mobile layout. Copy that URL into the contest entry.

## Phase 7.1 — final responsive fix
- Vision cards use three columns above 760px, two at 480–760px, and one below 480px.
- Descriptions no longer stretch vertically to create blank space above milestones.
- Compact checklist spacing, wrapped actions, and small-screen dialog/layout safeguards; no maximum milestone count or forced nested scrollbar.
- Editing a milestone restores focus to its updated Edit control.
- Browser storage and backup formats are unchanged. Test widths 320, 360, 390, 479, 480, 520, 760 and 768px using device emulation.

## Phase 7.2 — adaptive panel widths
The vision grid now uses a preferred minimum width of 180px, shrinking to the available width when necessary and allowing at most three columns. Fixed vision-grid breakpoints were removed. The number of columns responds to actual container width (including page padding), not device labels. The artwork, data keys and backup format are unchanged.
