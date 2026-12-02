# 02: Show Details safely for reminder occurrences

**What to build:** A person sees relevant Details in history and on an unlocked alarm screen, while locked alarms stay generic and notification previews do not expose Details. Reminder delivery and response actions remain reliable.

**Blocked by:** 01: Create and edit general reminders with Details.

**Status:** ready-for-agent

- [x] Available Details appear in occurrence history and on the unlocked alarm screen; empty Details are handled cleanly.
- [x] The locked alarm screen remains generic, in accordance with the existing alarm-screen decision; notification previews exclude Details.
- [x] Existing occurrence snapshots are reused where practical; do not introduce a separate historical-details mechanism if a substantially simpler solution suffices.
- [x] Completion, skip, snooze, overlapping alarms, pause and recovery continue to work for general reminders.
- [x] Verify representative behavior using existing journey tests and targeted Android checks on a disposable installation; distinguish actual system delivery from simulated delivery and record device details.

## Comments

- Verified on the disposable `pill_reminder_test` Android 16 (API 36) emulator. The locked/unlocked alarm journey used actual Android scheduled delivery and redelivery (the snooze was advanced for the test) in English and Spanish, covering snooze, completion, skip and undo. Scheduled overlapping-alarm checks passed in both languages.
- Notification preview checks used direct simulated delivery; pause/resume and long-gap recovery used test-driven transitions and simulated recovery, not a process restart. All passed. React Native journeys cover saved and empty Details in both languages. Typecheck, lint, 221 Jest tests, translation checks, Android unit tests and the debug build passed.
- Independent standards and specification reviews found no actionable defects.
