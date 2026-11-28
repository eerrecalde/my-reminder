# 01: Create a one-time Setup link on the web

**What to build:** A caregiver can create a one-time Reminder or Medicine in a bilingual, step-by-step browser flow, copy a Setup link, and share it for the recipient to review and save in the app. Establish the shared platform-independent creation rules and link generation needed by the app and web.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] The creator is available at `/create`, works on current mobile and desktop browsers, and offers English and Spanish.
- [x] The caregiver can enter a name, choose Reminder or Medicine, provide optional Medicine instructions, select a one-time date and time, choose notification or alarm mode, and review the proposal.
- [x] The form uses shared transferable options, validation and Setup link generation with the app, without introducing web React or breaking the existing mobile flow.
- [x] Date and time are clearly identified as recipient-local; a valid proposal is not rejected solely because it is past due in the caregiver's time zone. The recipient app retains final save-time validation.
- [x] The caregiver can copy the link or manually select it when clipboard access is unavailable, edit the form, and copy a new link without changing an earlier one.
- [x] The creator explains that link contents are readable by anyone with the link, the recipient chooses custom device sounds, and copying does not save a Reminder; no account, server-side reminder storage, or analytics collection of reminder details is introduced.
- [x] Keyboard operation and validation errors are accessible, and tests exercise both languages, clipboard paths and representative browser-to-recipient review and save behavior.
- [x] Existing `/setup` links and fallback remain functional.

## Comments

Implemented and merged in `cb87238`. Verified `/create` in English and Spanish at desktop and mobile viewport sizes, the browser creation and copy flows, and the Setup link parser and recipient review/save tests. The local fallback requested the APK with a test response; verification of the hosted site and distributed APK remains in ticket 05.
