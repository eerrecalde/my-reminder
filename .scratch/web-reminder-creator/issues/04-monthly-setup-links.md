# 04: Create monthly Setup links

**What to build:** A caregiver can propose a monthly Reminder or Medicine from the browser and share a Setup link that the recipient can review in the app.

**Blocked by:** 01 — Create a one-time Setup link on the web

**Status:** resolved

- [x] The creator supports a day of the month or the last day, multiple distinct times, a start date and an optional inclusive end date.
- [x] For days affected by short months, the caregiver can choose the existing last-day or skip policy; shared options and applicable validation keep app and web aligned.
- [x] Review and copy work in English and Spanish with keyboard access and the existing manual-copy fallback.
- [x] Representative generated links are accepted by the app and preserve the monthly schedule; tests cover short months, boundary dates and invalid inputs.

## Comments

Implemented monthly Setup links with shared day validation and short-month options. Verified the browser flow in English and Spanish, keyboard and copy fallback, app link parsing, short-month policies, boundary dates, and invalid inputs.
