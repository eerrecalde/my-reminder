# 05: Install and update Ding through Play

**What to build:** Ding can be installed and updated through an internal Play track using a verified release and documented signing process.

**Blocked by:** 01 — Set Ding's application ID; 02 — Create the Play developer account; 04 — Review release security and dependencies.

**Status:** ready-for-agent

- [ ] Confirm application ID availability and register Ding; resolve any conflict before continuing.
- [ ] Establish Play App Signing, upload-key ownership, secure backups, versioning and certificate fingerprints, keeping credentials out of source and logs.
- [ ] Build the actual release bundle, run current appropriate quality and emulator checks, and inspect the bundle and Play-delivered APK for identity, version, signing, permissions and debuggability.
- [ ] Install via an internal Play track and verify an update preserves test Reminders, schedules, outcomes and settings; document the device, build and results.
- [ ] Complete the release-artifact security checks from ticket 04 and record applicable findings and decisions.
- [ ] Follow documented Android toolchain and repository workflow; distinguish any owner-controlled and Play approval steps.
