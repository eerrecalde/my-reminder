# 04: Remove obsolete medicine-specific code

**What to build:** The app has one coherent Reminder model with no dead medicine-only functionality, while its shared scheduling, alert and occurrence infrastructure continues to work.

**Blocked by:** 01: Create and edit general reminders with Details; 02: Show Details safely for reminder occurrences; 03: Share general reminders through setup links.

**Status:** ready-for-agent

- [x] Audit the app, native Android, storage, bridge, links, web creator, translations, assets and tests; remove obsolete medicine-only models, branches, wording, icons and tests.
- [x] Remove obsolete medicine-specific storage and migration paths where they no longer serve current functionality; the owner permits a clean reset of disposable data.
- [x] Preserve live shared scheduling, alarm, notification, occurrence, pause and recovery behavior; do not delete shared infrastructure merely because its identifier has a medicine-related name.
- [x] Reconcile active product and domain documentation with the new model; preserve historical records as historical where appropriate.
- [x] Audit remaining medicine-related references and account for intentional general-use examples and historical records.
- [x] Run applicable tests, type checks, lint and disposable Android verification; report results and remaining limitations.

## Comments

- The single Reminder model no longer carries a type through the app, setup links, native bridge, occurrence snapshots or current database schema. Version 22 migrates existing records without changing their IDs, schedules, alarms or outcomes. Earlier schema steps remain solely to let older installations reach that migration; shared database, table, bridge, alarm and notification channel identifiers retain their historical names.
- The app's English and Spanish medicine examples are intentional. Historical security, performance and setup-link reports describe their dated baselines; the current privacy and publication materials remain assigned to ticket 06, and Play classification to ticket 05.
- Independent standards review found no actionable issues. The specification review noted the historical upgrade steps; they remain intentionally for tested compatibility rather than resetting existing installations.
- Verification: 211 JavaScript tests, TypeScript app and web checks, ESLint, translation checks, web build, Android unit tests and debug build passed. Browser journeys passed for one-time, daily, weekday, interval and monthly links in English and Spanish, including desktop and mobile keyboard and copy flows.
- The full 86-test instrumentation suite passed on the disposable `pill_reminder_test` Android 16 (API 36) emulator. The suite includes actual Android scheduled delivery and lock-screen alarm journeys as well as direct simulated delivery and simulated recovery; it does not establish physical-device behavior. The earlier full run had one outdated Taken-label assertion; it was corrected and the full rerun passed.
