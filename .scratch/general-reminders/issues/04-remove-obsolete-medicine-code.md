# 04: Remove obsolete medicine-specific code

**What to build:** The app has one coherent Reminder model with no dead medicine-only functionality, while its shared scheduling, alert and occurrence infrastructure continues to work.

**Blocked by:** 01: Create and edit general reminders with Details; 02: Show Details safely for reminder occurrences; 03: Share general reminders through setup links.

**Status:** ready-for-agent

- [ ] Audit the app, native Android, storage, bridge, links, web creator, translations, assets and tests; remove obsolete medicine-only models, branches, wording, icons and tests.
- [ ] Remove obsolete medicine-specific storage and migration paths where they no longer serve current functionality; the owner permits a clean reset of disposable data.
- [ ] Preserve live shared scheduling, alarm, notification, occurrence, pause and recovery behavior; do not delete shared infrastructure merely because its identifier has a medicine-related name.
- [ ] Reconcile active product and domain documentation with the new model; preserve historical records as historical where appropriate.
- [ ] Audit remaining medicine-related references and account for intentional general-use examples and historical records.
- [ ] Run applicable tests, type checks, lint and disposable Android verification; report results and remaining limitations.
