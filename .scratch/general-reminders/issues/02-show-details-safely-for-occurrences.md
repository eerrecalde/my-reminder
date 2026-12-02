# 02: Show Details safely for reminder occurrences

**What to build:** A person sees relevant Details in history and on an unlocked alarm screen, while locked alarms stay generic and notification previews do not expose Details. Reminder delivery and response actions remain reliable.

**Blocked by:** 01: Create and edit general reminders with Details.

**Status:** ready-for-agent

- [ ] Available Details appear in occurrence history and on the unlocked alarm screen; empty Details are handled cleanly.
- [ ] The locked alarm screen remains generic, in accordance with the existing alarm-screen decision; notification previews exclude Details.
- [ ] Existing occurrence snapshots are reused where practical; do not introduce a separate historical-details mechanism if a substantially simpler solution suffices.
- [ ] Completion, skip, snooze, overlapping alarms, pause and recovery continue to work for general reminders.
- [ ] Verify representative behavior using existing journey tests and targeted Android checks on a disposable installation; distinguish actual system delivery from simulated delivery and record device details.
