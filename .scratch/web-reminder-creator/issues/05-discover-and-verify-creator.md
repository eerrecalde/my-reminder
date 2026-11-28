# 05: Make the creator discoverable and verify the release

**What to build:** Caregivers can find the complete web creator from the domain homepage, and the site is ready for release without disrupting existing Setup links or app installation.

**Blocked by:** 01 — Create a one-time Setup link on the web; 02 — Create daily and weekday Setup links; 03 — Create interval Setup links; 04 — Create monthly Setup links

**Status:** resolved

- [x] Inspect the deployed root and add or update a small homepage linking to `/create` without inadvertently removing existing content.
- [x] Verify the complete creator on current mobile and desktop browsers, including English and Spanish, keyboard navigation, copy and manual fallback, and recipient review of representative links.
- [x] Verify the release package and deployment procedure preserve the existing `/setup` fallback, Android association metadata and distributed APK; confirm the existing setup-link flow still works.
- [x] Verify the creator clearly communicates recipient-local times, link readability, device-specific sound selection and that the recipient must save the proposal.
- [x] Record release verification and any remaining limitations so the site can be deployed safely.

## Comments

On 28 November 2026 the deployed root returned Surge's 404 page. Added a bilingual homepage linking to the creator. The local homepage was inspected at 1280×900 and 390×844, and keyboard navigation to the creator was checked.

The complete creator's existing browser scripts passed in Chromium at desktop and mobile viewport sizes, covering English and Spanish, keyboard operation, all schedule types, clipboard success and manual selection. Setup link and recipient review/save tests passed, as did the full JavaScript suite (19 suites, 219 tests). Those initial viewport checks did not establish behavior in a mobile browser on a device or in other browser engines. The creator displays recipient-local times, link readability, device-specific sound selection and the requirement to review and save in both languages.

A staging directory containing `web/` and the release APK retained the fallback and Android association. The hosted `/setup` response for a synthetic link and hosted association matched the staged sources; the association returned JSON over HTTPS. The staged APK matched the hosted download by SHA-256 (`7a55635227fcf6daaa8f4b10911d4f517aa850e383036fdd6bc0f6dc77e43c38`) and its signing certificate matched the association. Existing Android App Link and fallback verification is recorded in `docs/setup-links.md`. Follow that document's staging and post-deployment checks; deploying `web/` alone would delete the APK. No deployment was performed during this verification.

On 28 November 2026, the creator was also exercised in the official Chromium Android development snapshot 160.0.8191.0 (revision 1757092) on the disposable `pill_reminder_test` emulator, Android 16/API 36, with a 411 CSS-pixel viewport. The existing browser scripts passed for one-time, daily, weekday, interval and monthly links, English and Spanish, keyboard navigation, and simulated clipboard success and failure. A separate unstubbed copy action reported success. Recipient review and save were covered by the previously recorded app integration tests, rather than a new Android App Link launch in this run. Desktop browser checks used Chromium 158. The Android build is a development snapshot rather than stable Chrome; other browser engines were not tested.
