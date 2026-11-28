# 03: Create interval Setup links

**What to build:** A caregiver can propose an interval Reminder or Medicine from the browser, copy its Setup link, and have the recipient review the intended schedule in the app.

**Blocked by:** 01 — Create a one-time Setup link on the web

**Status:** resolved

- [x] The creator supports an interval in whole hours, a local date and time anchor, a start date and an optional inclusive end date.
- [x] Shared options and applicable validation keep app and web behavior aligned; the anchor is interpreted in the recipient's local time zone and interval spacing follows the existing contract.
- [x] Review and copy work in English and Spanish with keyboard access and the existing manual-copy fallback.
- [x] Representative generated links are accepted by the app and preserve the interval and anchor; tests cover validation, boundary cases and different caregiver and recipient time zones.

## Comments

Implemented interval Setup links with recipient-local anchors. Verified browser review and copy in English and Spanish, the app link parser, date and interval boundaries, and elapsed-hour spacing across a daylight-saving change with different caregiver and recipient time zones. The existing app contract rejects a local anchor that does not exist in the recipient’s time zone during a daylight-saving transition.
