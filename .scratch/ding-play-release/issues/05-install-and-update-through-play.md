# 05: Install and update Ding through Play

**What to build:** Ding can be installed and updated through an internal Play track using a verified release and documented signing process.

**Blocked by:** 01 — Set Ding's application ID; 02 — Create the Play developer account; 04 — Review release security and dependencies.

**Status:** ready-for-agent

- [x] Confirm application ID availability and register Ding; resolve any conflict before continuing.
- [x] Establish Play App Signing, upload-key ownership, secure backups, versioning and certificate fingerprints, keeping credentials out of source and logs.
- [x] Build the actual release bundle, run current appropriate quality and emulator checks, and inspect the bundle and Play-delivered APK for identity, version, signing, permissions and debuggability.
- [x] Install via an internal Play track and verify an update preserves test Reminders, schedules, outcomes and settings; document the device, build and results.
- [ ] Complete the release-artifact security checks from ticket 04 and record applicable findings and decisions.
- [x] Follow documented Android toolchain and repository workflow; distinguish any owner-controlled and Play approval steps.

## Comments

1 December 2026: Play Console reported `com.dingreminders` available, and Emiliano created Ding in his verified personal developer account. An internal testing release draft was opened; no bundle has been uploaded or released. Emiliano chose the existing private-release key as the upload key; Play's app-signing identity, backup verification and the delivered APK remain to be confirmed.

Later on 1 December: Emiliano built and uploaded an AAB from source revision `3e3708b3e5b9894f59f3eb8fa1b6826cc77fa582`, after the Okio fix. The local AAB SHA-256 was `f2d2cae26020708e68e971343af5d57fc882cd2e39aa9dd5717a02c49717be9a`; bundletool validated it, and its verified upload signature matched the recorded private-release certificate. Play accepted a bundle as version 3 (1.0.2), and the release is saved as a draft. Play's preview reports no testers selected and no deobfuscation file. Play reports automatic protection active and Google-managed app signing with a quantum-ready key and a previous key. Its Digital Asset Links snippet shows fingerprint `CC:DA:79:25:E6:CC:05:41:43:46:AF:5D:B9:A1:72:7E:A2:EA:47:23:8B:39:CC:C1:90:41:79:37:4F:E1:ED:B8`; determine which certificates apply to each Android version before updating associations in ticket 06. The uploaded file's hash has not yet been independently compared to the local AAB, and no Play-generated or installed APK has been inspected. No release has been published.

2 December 2026: The Console shows version 3 (1.0.2) available to internal testers since 1 December at 10:14, with the app unreviewed and a temporary package-name label. Emiliano's personal Google account was selected as the internal tester; he confirmed that the upload-key backup and its restoration have been verified. The Console download of the original AAB matched the local SHA-256 above. The Play-generated universal APK was inspected as described in the [security review](../preparation/security-review.md); the actual phone installation and update remain to be verified. A second version is being prepared for that update check. The existing installation of `com.myreminders` on the phone must be preserved.

2 December 2026 update verification: On Emiliano's Pixel 9a running Android 17, Google Play installed version 3 (1.0.2) and then updated the same installation to version 4 (1.0.3); Android reported `com.android.vending` as installer and retained the original install time. Emiliano confirmed that the synthetic Reminder, its daily schedule, recorded outcome and system-default language setting remained present. Before and after the update, Android showed the same exact Reminder alarm for 3 December at 14:16, plus its watchdog. This verifies the registered future alarm, not its eventual delivery. Emiliano deleted the test Reminder afterward; no Ding RTC alarm remained. The earlier unrelated installation was not modified.

The version 4 AAB from revision `1112ab786960de0b82b0078e3722dac552a21733` had SHA-256 `6ead41f359ab829149564303b9dce86f55218e8de055f2a85d2915a83dd8419b`; bundletool validated it, jarsigner verified it and its upload certificate matched the recorded key. Play accepted and released it to the internal track. Both installed base APKs verified against the Play Console's downloaded signing certificates, including both Android 17 hybrid certificates; see the [security review](../preparation/security-review.md). The full 85-test Android 16 emulator run was on version 3 with the same app code, and the version-only change passed the JS, translation, Android unit and debug-build checks. Play's no-deobfuscation-file warning remains; release minification is not enabled. Internal testing remains unreviewed by Play, and tickets 03 and 06 retain the privacy and Setup-link work before closed testing.

Emiliano agreed to keep the one-person internal test running while the npm tooling advisories are fixed in [ticket 09](09-fix-npm-tooling-advisories.md); this is not acceptance for broader distribution. The security criterion remains open while the outstanding SDK, network, hosting and privacy disclosure reconciliation from the ticket 04 handoff is completed with [ticket 03](03-prepare-privacy-and-play-content.md).
