# 02: Create daily and weekday Setup links

**What to build:** A caregiver can create daily or selected-weekday recurring Reminders and Medicines on the web and share them as Setup links for review in the app.

**Blocked by:** 01 — Create a one-time Setup link on the web

**Status:** resolved

- [x] The creator offers daily and weekday schedules, multiple distinct times, a start date, and an optional inclusive end date; weekday schedules support selecting days.
- [x] Shared options and applicable validation keep app and web behavior aligned, while respecting recipient-local date and time semantics.
- [x] Review, copy and manual-copy flows work in English and Spanish and remain keyboard accessible on mobile and desktop.
- [x] Representative generated links are accepted by the existing app contract and retain their schedule when reviewed; tests cover invalid and boundary inputs.

## Comments

Implemented daily and selected-weekday web Setup links. Verified the shared link contract, recipient review and save, English and Spanish browser flows, keyboard and clipboard fallback at mobile and desktop sizes, and the full JavaScript suite.
