# Ding Google Play release

Status: ready-for-agent

## Problem Statement

Emiliano wants people in the UK and Argentina to find and install Ding for free from Google Play. Family and friends should first try the app and report issues directly to him. The earlier production-readiness work was intended for private family distribution and explicitly excluded Play policy and public distribution; its recorded tests and security review do not establish that the current Play release is ready.

## Solution

Prepare Ding for Google Play under a personal developer account, run the required closed test, learn from testers and fix serious findings, then apply for production access and publish in the UK and Argentina. Reuse the existing private-release, reliability, testing and security work while checking the actual release and meeting current Play requirements. Keep the initial test practical: unusual recovery hardening, backup and special tester warnings are not prerequisites unless new evidence or policy makes further work necessary.

## User Stories

1. As Emiliano, I want a personal Play developer account, so that I can publish Ding myself.
2. As Emiliano, I want the account verified, so that I can submit releases.
3. As a person looking for Ding, I want its Play listing to use the Ding name, so that I recognise it.
4. As an English speaker, I want understandable listing and installation information, so that I know what the app does.
5. As a Spanish speaker, I want understandable listing and installation information, so that I can evaluate the app.
6. As a person in the UK, I want to find and install Ding for free, so that I can use Reminders.
7. As a person in Argentina, I want to find and install Ding for free, so that I can use Reminders.
8. As Emiliano, I want availability limited initially to the UK and Argentina, so that the launch matches my intended audience.
9. As Emiliano, I want to check the intended application ID is available, so that Ding can have a stable Play identity.
10. As Emiliano, I want Ding to use the intended application ID before its Play registration, so that subsequent updates belong to the same app.
11. As Emiliano, I want Play signing and upload credentials understood and protected, so that releases and future updates remain trustworthy.
12. As Emiliano, I want the actual release bundle inspected, so that I know what is being distributed.
13. As a tester, I want to install Ding through Google Play, so that installation and updates are straightforward.
14. As a tester, I want to receive an update through Google Play, so that I can try fixes without losing my Reminders and settings.
15. As Emiliano, I want to invite family and friends to a closed test, so that they can try Ding before its public release.
16. As Emiliano, I want to confirm tester opt-in and the required test duration, so that I can apply for production access when eligible.
17. As a tester in either launch country, I want to join the closed test, so that I can participate from my Play account.
18. As a tester, I want a direct way to report a problem to Emiliano, so that he can understand and address it.
19. As Emiliano, I want tester feedback and fixes recorded, so that I can assess the test and answer Play's production-access questions.
20. As Emiliano, I want serious issues discovered in testing fixed before applying for production, so that the public release benefits from the test.
21. As Emiliano, I want smaller improvements assessed separately, so that they do not automatically prevent release.
22. As a person setting a Reminder, I want scheduling and alert delivery to continue working in the Play build, so that I can use Ding as intended.
23. As a person recording a Medicine, I want Ding to present it as a reminder and tracking tool, so that it does not imply medical advice or prove a dose was taken.
24. As a person using Alarm mode, I want an appropriate alert and notification fallback, so that Android can show the reminder within its permission rules.
25. As a person using a Setup link, I want it to open the Play-installed app, so that I can review the proposed Reminder or Medicine.
26. As a person without Ding, I want the Setup link fallback to offer appropriate installation guidance, so that I can install the app and reopen the link.
27. As a person viewing a Setup link, I want the link association to match the distributed app, so that Android can verify it.
28. As a person deciding whether to install Ding, I want an accurate privacy policy and Play data disclosure, so that I can understand how my information is handled.
29. As a person using a Medicine, I want relevant health disclosures to be accurate, so that the Play listing describes Ding honestly.
30. As a user, I want a support contact, so that I can report an issue after release.
31. As Emiliano, I want the Android dependencies checked for applicable advisories, so that release decisions reflect current findings.
32. As Emiliano, I want the actual release permissions and exported components inspected, so that the security review covers what will be distributed.
33. As Emiliano, I want appropriate current automated and device checks, so that earlier results are not mistaken for proof about a changed build.
34. As Emiliano, I want remaining risks and decisions recorded, so that I can decide whether to proceed with testing and release.
35. As Emiliano, I want to apply for production access after meeting the applicable Play requirements, so that Ding can become publicly available.
36. As a public user, I want a working Play installation and update path, so that Ding remains usable as it evolves.

## Implementation Decisions

- The product is Ding, free to users, initially available in the UK and Argentina. Retain the established English and Spanish localized branding unless a separate product decision changes it. Describe the app as a Reminder and Medicine tracking tool; do not imply medical advice or that an outcome proves medicine was taken.
- Emiliano will publish as an individual using a personal developer account. He does not currently have one. Verify current account registration, identity, device-verification, fees and eligibility requirements with Play when performing the work; human-controlled account creation and verification may require his participation.
- Aim to set the Android application ID to `com.dingreminders` before creating the Play listing, subject to availability. This explicitly supersedes the earlier Ding branding spec's decision to preserve the old ID: Emiliano has confirmed that there are no existing user installations to migrate. The application ID is distinct from the source namespace; assess each change rather than assuming a namespace rename is required. Do not claim availability until Play confirms it.
- Review all ID-dependent configuration, release scripts, tests and Android App Links. The existing hosted association refers to the old ID and release certificate. Align the hosted association with the new ID and actual Play app-signing certificate, while respecting supported existing setup URLs and their fallback. Verify whether old associations or certificates should remain during the transition. Avoid publishing association changes without the appropriate host access and verification.
- Establish Play App Signing, upload-key ownership, certificate fingerprints, secure backups, bundle creation, versioning and future update instructions. Existing private APK signing and same-key upgrade evidence are useful prior art but do not prove the Play delivery path. Do not expose credentials or assume the upload key and Play app-signing key are identical.
- Reassess the current release configuration and policies at execution time, including target API, notification, exact-alarm and full-screen-intent requirements, Play declarations and any applicable health-app requirements. Complete required account and app setup, store listing, privacy policy, Data safety, health declaration and support contact. Audit app-owned code and dependencies before making data-handling claims, including Setup link hosting and distribution behavior. Do not assert that no data is collected or shared without evidence.
- Build on the previous targeted security review. Generate and assess the resolved Android release runtime dependency graph against appropriate advisories, inspect the actual distributed release's manifest and artifacts, repeat relevant dependency checks, and record findings, fixes and conscious risk decisions. Assess changes made after the earlier review.
- Configure a closed test in both intended countries. Recruit at least 12 testers with additional invitees if feasible; track actual opt-in and continuous duration, tester feedback and significant fixes. Verify the current Play criteria rather than treating invitation or app installation alone as opt-in. Apply for production access after the criteria are met and serious test findings are fixed; production remains subject to Google's approval.
- Testers contact Emiliano directly using a support method he chooses. Prepare a support email for the public listing; no separate support system is required. Do not introduce special tester warnings about missed reminders or data loss as a product requirement; comply with applicable Play disclosure rules.
- Respect the existing Alarm screen decision: generic content while locked, Android-controlled full-screen interruption, notification fallback and a two-minute display wake limit. Note that ordinary notification contents can expose Medicine instructions depending on Android settings; review policy and disclosure implications without assuming a new privacy control has been agreed.
- Follow the repository's feature-branch, commit, push, merge and remote-verification workflow for code changes. Distinguish completed local work from steps requiring account ownership, Play approval, tester participation or external hosting.

## Testing Decisions

- Good tests verify observable behavior and preserved data, rather than internal implementation. Prefer the existing app-to-Android integration and emulator boundaries, signed-artifact inspection and a Play-installed app; do not add a test framework without a demonstrated need.
- Re-run the project's TypeScript, lint, JavaScript, translation and Android quality checks on the release candidate. Use the documented JDK and SDK setup before Android builds or tests. Use existing disposable-emulator instrumentation for create/edit, scheduling, access, Alarm delivery, storage and language behavior as relevant; distinguish simulated calls from actual Android delivery.
- Inspect the real release bundle and its generated or Play-delivered APK for application ID, version, permissions, debuggability and signing identities. Verify a Play-installed build receives a subsequent Play update and retains test Reminders, schedules, outcomes and settings. No migration from the former application ID is required for existing users.
- Exercise verified Setup links on an installed Play-signed build on cold and running starts, and verify the uninstalled fallback with synthetic data. Confirm the hosted association is served correctly for the actual application ID and app-signing certificate. Check the installation guidance points to the intended distribution path.
- Validate English and Spanish app and store presentation, listing assets and required declarations against the release. Review privacy policy and data safety claims against observed app and dependency behavior; inspect release network behavior where needed to resolve uncertainty.
- Use the closed test to collect real-device feedback. Record the build, test duration, opt-in evidence, issues, fixes and outstanding decisions; distinguish a successful Play review from independent proof of reliability or security.

## Out of Scope

- Backup, cross-device transfer, or restore of Reminder and Medicine data; encryption redesign.
- Making all interruption, concurrency and clock-change hardening in the existing post-MVP recovery ticket a precondition for the first closed test, unless a serious finding or applicable requirement changes the decision.
- A mandatory comprehensive physical-device reliability checkpoint before inviting family and friends, or special warnings solely because this is a test.
- Medical advice, dosing recommendations, assertions of guaranteed delivery, or interpreting a recorded outcome as proof that medicine was taken.
- New monetization, cloud accounts, unrelated feature development, or distribution beyond the initially selected countries.

## Further Notes

- Prior private-family readiness work covers private-key signing, channel warnings, measured long-history performance, UI refactoring, integration checks, quality gates and a focused security review. It intentionally excluded Play policy and public release. Its evidence is point-in-time and must not be described as current release verification.
- The existing recovery follow-up records receiver-thread and scheduler-lock contention, alarms due during recovery, process-death handoff, clock changes and interrupted recovery as unverified or unresolved. Keep these visible for the release decision without silently promoting them to mandatory beta scope.
- Play policies and account requirements can change. Verify authoritative current requirements and the account's actual console state at execution time. Availability of the proposed application ID, policy approval, tester participation and production access are not yet established.
- The agreed test boundaries are existing app-to-Android integration and emulator tests, signed Play-artifact and declaration inspection, and installation and update verification through Play.
