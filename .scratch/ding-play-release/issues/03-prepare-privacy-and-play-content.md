# 03: Prepare Ding's privacy and Play content

**What to build:** Prospective Ding users can understand the app, contact its publisher and read accurate privacy information in preparation for the Play listing.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] Review current app and dependency data handling, including Setup links and hosting, with evidence sufficient to support the privacy policy and Data safety answers.
- [ ] Prepare an accurate publicly accessible privacy policy and health-app disclosures consistent with current Play policy; do not assert no data collection or sharing without evidence.
- [x] Prepare English and Spanish listing content and assets using the established Ding branding and an accurate Reminder and Medicine description.
- [ ] Prepare Data safety and health declaration answers and identify the support email with Emiliano; record any remaining steps requiring account access.
- [ ] Verify privacy policy availability and content against the release before closed-test submission; record review limitations.

## Comments

29 November 2026: Draft audit, policy, bilingual listing copy and declaration guidance are in [preparation/privacy-and-play-draft.md](../preparation/privacy-and-play-draft.md). Emiliano confirmed the public support address is emierredevelopment@gmail.com; support emails will be kept while needed for support, then deleted. The resolved offline release runtime classpath was inspected but its SDK data practices and the actual release have not been verified. The public policy, in-app access, localized screenshot assets and final declarations remain outstanding. No acceptance criterion is yet verified in full.

29 November 2026: Published the bilingual [privacy policy](https://ding-reminders.surge.sh/privacy) and verified its content over HTTPS. Added a bilingual health disclaimer and policy link in the app; verified visibility and browser launch on a disposable Android 16 debug build, but Chrome first-run setup prevented an end-to-end policy-page check there. The existing public APK and link association were preserved. Prepared localized listing copy, feature graphics and two synthetic-data screenshots per language; see [preparation](../preparation/privacy-and-play-draft.md). The full JS suite, lint, typecheck, translations and Android unit tests/build passed. The actual Play build, SDK data practices, geographic access, final Data safety answers and pre-submission policy review are not yet verified; remaining criteria stay unchecked.

29 November 2026 follow-up: Saved the resolved release runtime dependency graph, inspected a freshly generated release manifest without producing a signed artifact, reviewed Surge and Play's data-safety definitions, and recorded candidate answers and their limits in [preparation](../preparation/privacy-and-play-draft.md#follow-up-data-review--29-november-2026). The ordinary manifest task failed signing validation; the inspection-only run explicitly excluded that task. An actual release bundle, SDK transmission evidence, host logging specifics and final Console declarations remain outstanding. No further criterion has been checked.

29 November 2026: Built a release-configured APK using a disposable key and opened a synthetic Medicine Setup review on a disposable Android 16 emulator. This confirms a test release build launches, not Play signing, verified links, network-data practices or actual alarm delivery. The test APK and key were removed. Revisit remaining checks with the evidence from tickets 04, 05 and 06, then perform the policy review before ticket 07's closed-test submission.

2 December 2026: The internal Play-installed APK includes Google Play's automatic installer protection and licence-check permission; the [privacy preparation](../preparation/privacy-and-play-draft.md#play-release-evidence--2-december-2026) records the remaining offline, telemetry and disclosure questions. Play installation and update were exercised in ticket 05. Final policy and Data safety claims still require review against the actual Play build, SDKs and hosting practices; no additional criterion is checked here.

2 December 2026: Inspected Ding’s Play Console directly. Automatic protection showed one service active, with Installer check on; Play Integrity API showed zero of seven services active. The automatic-protection settings page had no telemetry switch. This does not establish whether telemetry is enabled or whether any data is transmitted; the remaining audit and pre-submission criteria remain unchecked.

2 December 2026: On Emiliano's Pixel 9a (Android 17), Play-installed `com.dingreminders` version 4 (1.0.3) displayed the health disclaimer in settings; its Privacy policy button opened `https://ding-reminders.surge.sh/privacy` in Brave and the policy was visibly rendered. The public response matched `web/privacy.html` on the same day. This verifies access on that device at this point in time, not completeness against unresolved SDK/host practices or availability immediately before closed-test submission. Existing reminders and settings were preserved. No additional acceptance criterion is fully verified.

2 December 2026: Saved the Health apps declaration as Medication and treatment management and saved the published privacy-policy URL in Play Console. Both are staged in Publishing overview and were not sent for review. Rechecked Google's installer-check and anti-tamper descriptions and Surge's published logging policy; the inferences and limits are recorded in [preparation](../preparation/privacy-and-play-draft.md#play-declarations-and-installer-check-review--2-december-2026). Data safety and release-specific reconciliation remain open; no additional acceptance criterion is fully verified.

2 December 2026: With Emiliano's permission, exercised a synthetic Medicine proposal on the disposable Play-installed Pixel 9a (Android 17, version 4) and attempted to inspect per-app network accounting. The accounting did not provide usable app-specific byte totals, so no conclusion about collection or sharing is drawn. Cleared only the disposable Ding app data, resetting its settings and removing the test Medicine; no active Ding wakeup alarms remained. No support was contacted. Remaining audit, declaration and final pre-submission criteria stay unchecked.
