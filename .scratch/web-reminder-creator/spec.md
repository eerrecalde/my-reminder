# Web reminder creator

Status: ready-for-agent

## Problem Statement

A caregiver who wants to help someone set up a Reminder or Medicine currently needs the app to create a Setup link. They need a lightweight way to propose the same reminder from a browser while leaving the recipient in control of saving it.

## Solution

Provide a mobile- and desktop-friendly, bilingual web creator on the existing domain. The caregiver completes a step-by-step form and copies a Setup link to share through their preferred channel. The recipient opens the link in the app, reviews the proposal and chooses whether to save it.

## User Stories

1. As a caregiver, I want to open a web creator without installing the app, so that I can help set up a Reminder quickly.
2. As a caregiver, I want to find the creator from the domain's homepage, so that I can start without knowing a special URL.
3. As a caregiver, I want to use the creator on a phone, so that I can create a link on the device I have at hand.
4. As a caregiver, I want to use the creator on a desktop browser, so that I can work comfortably on a larger screen.
5. As a caregiver, I want a step-by-step form aligned with the app, so that the options are understandable.
6. As a caregiver, I want to switch between English and Spanish, so that I can use the creator in my preferred supported language.
7. As a caregiver, I want to propose a Reminder with a name, so that the recipient knows what they are being reminded about.
8. As a caregiver, I want to propose a Medicine with optional instructions, so that the recipient can review relevant details.
9. As a caregiver, I want to create a one-time schedule, so that I can propose a single Reminder.
10. As a caregiver, I want to create a daily schedule with multiple times, so that a Reminder can recur during the day.
11. As a caregiver, I want to choose weekdays and multiple times, so that a schedule can match a weekly routine.
12. As a caregiver, I want an interval schedule with an anchor, so that occurrences can be spaced by the desired number of hours.
13. As a caregiver, I want a monthly schedule with its short-month policy, so that the schedule behaves predictably in shorter months.
14. As a caregiver, I want to choose start and optional end dates for recurring schedules, so that the proposal has the intended duration.
15. As a caregiver, I want to choose notification or alarm mode, so that the proposed alert suits the recipient.
16. As a caregiver, I want to understand that the recipient chooses custom device sounds, so that I do not assume my selection transfers.
17. As a caregiver, I want dates and times identified as the recipient's local time, so that I can propose the intended schedule from another time zone.
18. As a caregiver, I want clear validation errors, so that I can correct an incomplete or invalid proposal.
19. As a caregiver, I want to review the proposal before copying, so that I can check it reflects my intention.
20. As a caregiver, I want to copy a Setup link, so that I can share it through WhatsApp, email or another service.
21. As a caregiver, I want a manual copy option when clipboard access fails, so that I can still share the proposal.
22. As a caregiver, I want to know anyone with the link can read it, so that I can decide what details to include.
23. As a caregiver, I want to know the recipient must review and save the proposal, so that I do not mistake copying for creating a Reminder on their device.
24. As a caregiver, I want to change my form and copy a new link, so that I can correct or adapt a proposal.
25. As a caregiver, I want an already shared link to retain its original contents, so that later form changes do not silently change the proposal.
26. As a caregiver using a keyboard, I want to operate the form and copy flow accessibly, so that I do not need a pointing device.
27. As a recipient, I want to review and edit the proposed details in the app before saving, so that I remain in control.
28. As a recipient, I want to choose a device-specific sound in the app, so that the selected sound is available on my device.
29. As a recipient, I want existing Setup links and installation fallback to keep working, so that earlier shared messages remain useful.
30. As a maintainer, I want shared rules and options to have one source of truth, so that the mobile and web creation flows do not drift.

## Implementation Decisions

- Keep the web creator in the existing repository and domain; use a static HTML/CSS and TypeScript browser build without introducing React for the web.
- Host the creator at /create. Preserve the existing /setup app-link contract and fallback. Inspect the deployed root and add or update a small homepage linking to the creator without removing existing content inadvertently.
- Share a platform-independent reminder model, transferable option definitions, Setup link generation and applicable validation between the app and browser. Reuse existing logic where possible; separate platform-specific UI and Android capabilities. Reuse suitable translations where practical.
- Support the existing version 1 Setup link contract and all existing transferable creation options. Sound selection is device-specific and remains with the recipient; do not imply it is carried in the link.
- Interpret entered dates and times in the recipient's local time zone, as the current protocol does. Do not reject a proposal solely because it appears past due in the caregiver's local time zone. The recipient's app validates temporal eligibility on save.
- Generate the link locally. Do not require an account, persist reminder details on a server, or collect those details through analytics. Copying does not send, save, or provide delivery confirmation.
- Support clipboard failure with a selectable link. Editing the form generates a new link without modifying previously copied links.
- Keep deployments compatible with existing app links, association metadata and the distributed APK; site deployment replaces the hosted contents and must retain required assets.

## Testing Decisions

- Prefer tests of observable user and protocol behavior over component internals. Use the browser creation and recipient app review/save flow as the highest practical seam, supported by existing Setup link parser/generator and mobile integration seams for edge cases.
- Exercise both Reminder and Medicine, all schedule types and alert modes, date/time and short-month boundaries, special characters, validation and recipient-local time semantics. Assert generated links are accepted and interpreted correctly by the existing app contract.
- Verify English and Spanish, navigation, keyboard operation, copy success and manual fallback, privacy and saved-state messaging, and editing to create a new independent link on mobile- and desktop-sized browsers.
- Preserve and extend existing Setup link contract and app-flow integration tests; use existing schedule tests as prior art for boundary cases. Verify the existing /setup fallback and Android association remain intact after deployment.

## Out of Scope

Caregiver accounts, server-side reminder storage, sending messages, delivery/read/save tracking, changing or deleting a previously shared link, remote creation without recipient confirmation, selecting device-specific sounds on the web, and changing the Setup link protocol without a demonstrated need.

## Further Notes

Setup links are readable by anyone holding them, do not verify the sender and do not expire automatically. The existing app reviews a proposal before saving and performs final temporal validation. The approved UX must not claim copying or sharing creates a saved Reminder.
