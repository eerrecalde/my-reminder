# 01: Create and edit general reminders with Details

**What to build:** A person starts directly with a Reminder's name and optional multiline Details, reviews and saves it, and can see and edit those Details later. Existing schedules and alert choices remain available.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [x] The app no longer asks a person to choose Reminder or Medicine; creation proceeds to name and Details.
- [x] Details are optional multiline plain text; blank, Unicode, line breaks and a reasonable consistent length limit are handled correctly.
- [x] Creating, reviewing, listing and editing reminders preserves and displays Details appropriately.
- [x] One-time and recurring schedules, alert modes, completion and pause behavior remain usable.
- [x] English and Spanish flows use consistent general Reminder language and include examples of varied uses, including the requested pill or medicine example.
- [x] Existing app journey tests and appropriate Android creation and editing checks cover the behavior; report verification results.
- [x] A clean reinstall or data reset is acceptable; preserve the app identity. The owner's disposable-data decision overrides the normal migration requirement.

## Comments

See the parent feature spec for privacy, policy uncertainty, and shared decisions.

- Verified on the disposable Android 16 (API 36) emulator: creation and editing preserve Details and register the daily schedule. JavaScript journeys, typecheck, lint, translations, Android unit tests and debug build passed. The first emulator attempt reached the lock screen; the rerun passed after unlocking.
- Setup sharing with nonblank Details is temporarily unavailable to prevent losing content; ticket 03 implements Details in setup links.
