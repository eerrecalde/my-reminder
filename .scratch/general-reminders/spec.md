# General-purpose reminders and optional Details

Status: ready-for-agent

## Problem Statement

Ding currently offers a separate Medicine type and presents medication-specific features and language throughout its app and publication materials. Google Play identifies medication reminders as a health feature and requires organization registration for health apps, complicating publication from the owner's individual account. People need a simple reminder app for many purposes, with room for context, while the owner needs an accurate Play declaration and a clear understanding of any remaining review risk.

## Solution

Provide one general-purpose Reminder with an optional free-text Details field. Remove the type-selection step and medicine-exclusive functionality and dead code, while retaining reliable scheduling and reminder functionality. Show a range of example uses, including a pill or medicine example as requested. Review the whole product and its publication materials for consistent positioning, and obtain Google Play clarification about that example and classification; do not promise approval or misrepresent features in the declaration.

## User Stories

1. As a person setting a reminder, I want to begin entering its name immediately, so that I do not choose between reminder types.
2. As a person setting a reminder, I want to add optional Details, so that I can include useful context.
3. As a person setting a reminder, I want to leave Details blank, so that simple reminders stay quick to create.
4. As a person setting a reminder, I want to enter multiple lines of text, so that addresses and other context remain readable.
5. As a person discovering Ding, I want examples of different uses, including a pill or medicine example, so that I understand its flexibility.
6. As a person editing a reminder, I want to change or remove Details, so that my reminder stays useful.
7. As a person reviewing a reminder before saving, I want to see its Details, so that I can check them.
8. As a person browsing reminders, I want to see Details, so that I can identify the reminder's context.
9. As a person reviewing occurrences, I want to see their available Details, so that I can understand what they concerned.
10. As a person receiving an unlocked alarm, I want to see Details, so that the alarm provides context.
11. As a person whose phone is locked, I want the alarm screen to stay generic, so that private content is not exposed.
12. As a person receiving notifications, I want Details excluded from notification previews, so that sensitive context is not exposed there.
13. As a person creating a setup link, I want to provide optional Details, so that the recipient receives relevant context.
14. As a person creating a setup link on the web, I want the same general reminder and Details model, so that the link matches the app.
15. As a person sharing a setup link, I want to know its contents are readable by anyone with the link, so that I can decide what to share.
16. As a setup-link recipient, I want to review the proposed reminder and Details before saving, so that a link cannot silently create a reminder.
17. As a setup-link recipient, I want links without Details to work, so that simple reminders are easy to share.
18. As a person using recurring reminders, I want existing schedule options to continue working, so that simplification does not disrupt my routine.
19. As a person using alarms or notifications, I want alert, snooze, completion, pause and recovery behavior to remain reliable, so that reminders still reach me.
20. As an English or Spanish speaker, I want coherent translated language throughout the app and website, so that all reminder flows are understandable.
21. As a prospective user, I want the listing, website and privacy policy to describe the actual product and data handling, so that I can make an informed choice.
22. As the app owner, I want an accurate Play declaration and review of Google's rules, so that the submission honestly reflects the app.
23. As the app owner, I want the medicine example's classification clarified with Google Play, so that I understand the publication risk.
24. As a maintainer, I want obsolete medicine-only code removed, so that there are no misleading or dead paths to maintain.
25. As a maintainer, I want shared reminder functionality retained and verified, so that removing a type does not remove working features.

## Implementation Decisions

- Use Reminder, Reminder occurrence, Details and Setup link in the domain glossary. There is no separate Medicine type in the intended model.
- Remove type selection in both the app and the web creator; details entry, schedule selection and review remain. Keep all existing schedule and alert modes unless they were exclusive to medicine and have no general reminder purpose.
- Details are optional multiline plain text. Apply a reasonable consistent maximum and validation in the app, web creator and setup-link parser; preserve Unicode, line breaks and safe encoding. A blank value is equivalent to no Details.
- Show Details on review, editing, reminder lists, history and the unlocked alarm screen. Do not include Details in notification previews or the locked alarm screen. Continue respecting the existing decision that the locked full-screen alarm is generic.
- Occurrences already snapshot instructions. Reuse that behavior for Details where practical; do not build a separate historical-details mechanism solely to preserve previous values if a simpler solution is substantially easier.
- Setup links carry optional general Details and do not contain a medicine type. Remove the old medicine-specific link format and parser branches; existing links can be assumed not to matter. Recipients still review before saving. Clearly warn that link contents, including Details, can be read by anyone with the link and may pass through browser, hosting and network services.
- The installation and its data are disposable; no migration or old-alarm preservation is required. A clean uninstall or data reset is acceptable. This explicit user decision overrides the general migration and existing-data requirements in the coding standards for this change. Preserve app identity and existing general reminder features unless a separate decision authorizes changing them.
- Remove truly obsolete medicine-specific code, models, conditional behavior, text, icons and tests; trace references across the React Native app, native Android storage, bridge, alarms, translations, setup-link handling and web creator. Distinguish dead code from shared live infrastructure before deleting or renaming it.
- Audit all user-facing wording and publication materials, including both languages, Android resources, website, privacy policy, store listing, screenshots and declaration. General-purpose examples should include a pill or medicine example per the user's decision. Do not claim this is categorically safe under Google Play policy.
- Review current authoritative Play policy and the final implementation, accurately complete the health declaration, and seek written Google Play clarification about mentioning medicine and the app's classification. Track any unanswered question or publication blocker explicitly; do not infer approval from omission of the medicine type.
- Update domain and setup-link documentation and reconcile affected active product guidance. Preserve unrelated historical records where appropriate without presenting obsolete behavior as current.

## Testing Decisions

- Good tests exercise observable behavior and real user journeys rather than mirroring implementation. Prefer existing app and web interaction seams; use targeted native Android integration checks where the behavior cannot be established through the interface alone.
- Extend existing creation, editing, scheduling, translation, setup-link and link-flow tests to cover a single reminder type, optional and multiline Details, blank Details, validation and Unicode round trips, review and saving.
- Cover the web creator and link recipient together, including privacy notice, Details escaping and encoding, type-free URLs and rejection of unsupported obsolete medicine links.
- Reuse Android integration and disposable emulator workflows to verify storage, occurrence behavior, alarm and notification delivery, snooze, recovery, unlocked display, and absence of Details on the locked alarm screen and notification previews. Distinguish simulated delivery from actual system delivery.
- Verify representative one-time and recurring schedules, English and Spanish wording, and retained outcomes and pause behavior; ensure medicine-only branches are removed without regressing shared reminder behavior.
- Perform a structured text and asset audit across app, website and publication materials; inspect all remaining medicine references and account for the explicitly requested example and historical references.
- Run applicable project type checks, lint, tests and Android checks using the documented local toolchain. Record the device or emulator and Android version, results, and any unverified Play or hosted-publication steps.

## Out of Scope

- Medical advice, dose calculation, medication management, health data integrations or any new medicine-specific feature.
- Preserving disposable pre-release app data or compatibility with obsolete medicine setup links.
- Promising Play approval or declaring the app outside health policy without verification.
- Changing the app identity or registration to an organization.

## Further Notes

Google explicitly lists medication reminders as a health feature and says developers providing health apps must register as an organization. The effect of a medicine example in an otherwise general app is not established by the cited guidance; written clarification is desirable, but is not itself a guarantee of acceptance. Sources: https://support.google.com/googleplay/android-developer/answer/14738291 and https://support.google.com/googleplay/android-developer/answer/10788890.

## Comments

The owner confirmed the design in conversation. The owner confirmed the proposed test seams.
