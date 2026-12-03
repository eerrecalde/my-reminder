# 06: Align and verify publication materials

**What to build:** The website, privacy information and Play presentation accurately describe the completed general Reminder app, including its Details and sharing behavior, and the owner can see any remaining publication blockers.

**Blocked by:** 02: Show Details safely for reminder occurrences; 03: Share general reminders through setup links; 04: Remove obsolete medicine-specific code; 05: Review Google Play classification and medicine examples.

**Status:** ready-for-agent

- [ ] Audit and update English and Spanish app copy, website, privacy policy, listing text, screenshots and other current publication materials for consistency with the finished behavior.
- [x] Include the agreed general-use examples, including a pill or medicine example, without representing it as guaranteed acceptable to Google Play.
- [x] Accurately describe Details storage, notifications and setup-link visibility, including sharing and hosting exposure.
- [ ] Review the health declaration against the final app and current policy; record the evidence and accurately apply the declaration where access and authorization permit.
- [ ] Verify relevant app and website journeys and publication materials; distinguish prepared changes from changes actually published.
- [x] Record any unanswered Play clarification, unavailable access, unverified hosted update or other release blocker. Do not claim Play approval without evidence.

## Comments

- 3 December 2026: Updated the local bilingual website and privacy policy and the English and Spanish Play listing drafts. They describe general Reminders, optional Details, readable Setup links and the notification and locked-alarm privacy behaviour. These are prepared changes, not published updates. The historical Play screenshots depict the previous product and must be recaptured from the final build and reviewed before upload; existing Play listing and Console state were not inspected or updated in this work.
- Reviewed Google's current [health declaration](https://support.google.com/googleplay/android-developer/answer/14738291), [account requirements](https://support.google.com/googleplay/android-developer/answer/10788890) and [health policy](https://support.google.com/googleplay/android-developer/answer/16679511) against the general Reminder scope. Medication reminders remain a listed health example. Google has not answered the [draft clarification](../play-classification-research.md); account eligibility and classification remain unresolved. Medication and treatment management was saved for the earlier Medicine release, pending review, on 2 December; it has not been reassessed in Console for this release. Do not infer approval or submit an unsupported declaration. The release Data safety and Play-injected installer-check practices also require final review.
- Local desktop landing page and mobile privacy page were visually inspected; the local changes have not been deployed or verified on the host. Existing app and link journey tests passed; these are automated checks, not a new physical-device or Android alarm-delivery check. Typecheck, web typecheck, lint, translations, 211 Jest tests, Android unit tests and debug build passed. No Android device was connected for fresh store screenshots. The remaining unchecked criteria require updated screenshots, final release and hosting verification, and a supported Console declaration.
