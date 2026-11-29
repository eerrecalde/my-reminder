# 06: Make Setup links work with the Play release

**What to build:** A Setup link opens the Play-installed Ding app, and someone without the app receives appropriate installation guidance.

**Blocked by:** 05 — Install and update Ding through Play.

**Status:** ready-for-agent

- [ ] Update the hosted verified-link association for the new application ID and actual Play app-signing certificate, considering whether old associations must remain supported.
- [ ] Verify Android resolves a synthetic Setup link to the Play-installed app on cold and running starts, and that the proposed Reminder or Medicine can be reviewed.
- [ ] Verify the uninstalled fallback and Play installation guidance, including reopening the original link; retain supported existing Setup URLs.
- [ ] Record host, certificate and verification evidence without exposing user data; do not claim simulated delivery as Android verification.

## Handoff from ticket 01

The hosted association currently names `com.myreminders` and the private APK signing certificate. The new app ID is `com.dingreminders`; obtain the actual Play app-signing SHA-256 fingerprint from Play Console (the upload key may differ), update and deploy the association for that package and certificate, and verify HTTPS serving and Android domain verification on a Play-installed build. Decide whether the old association should remain before publishing. Existing Setup URLs and fallback must remain supported. The new ID has not been confirmed available on Play.
