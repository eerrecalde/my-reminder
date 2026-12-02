# 06: Make Setup links work with the Play release

**What to build:** A Setup link opens the Play-installed Ding app, and someone without the app receives appropriate installation guidance.

**Blocked by:** 05 — Install and update Ding through Play.

**Status:** resolved

- [x] Update the hosted verified-link association for the new application ID and actual Play app-signing certificate, considering whether old associations must remain supported.
- [x] Verify Android resolves a synthetic Setup link to the Play-installed app on cold and running starts, and that the proposed Reminder or Medicine can be reviewed.
- [x] Verify the uninstalled fallback and Play installation guidance, including reopening the original link; retain supported existing Setup URLs.
- [x] Record host, certificate and verification evidence without exposing user data; do not claim simulated delivery as Android verification.

## Handoff from ticket 01

The hosted association currently names `com.myreminders` and the private APK signing certificate. The new app ID is `com.dingreminders`; obtain the actual Play app-signing SHA-256 fingerprint from Play Console (the upload key may differ), update and deploy the association for that package and certificate, and verify HTTPS serving and Android domain verification on a Play-installed build. Decide whether the old association should remain before publishing. Existing Setup URLs and fallback must remain supported. The new ID has not been confirmed available on Play.

## Handoff from ticket 05

Play registered `com.dingreminders` and its Console's Digital Asset Links snippet lists `CC:DA:79:25:E6:CC:05:41:43:46:AF:5D:B9:A1:72:7E:A2:EA:47:23:8B:39:CC:C1:90:41:79:37:4F:E1:ED:B8`. The Play-installed Android 17 APK also uses v3.2 hybrid certificates; their fingerprints and the Console certificate comparison are recorded in the [security review](../preparation/security-review.md). Determine the correct association for each supported Android version from current Android/Play guidance and verify ordinary link resolution before deployment claims. The Play installation and update succeeded; verified Setup links and the fallback have not yet been tested for the Play release.

## Comments

2 December 2026: Published the updated association and bilingual Play fallback to `ding-reminders.surge.sh`. The association retains `com.myreminders` and its private-release certificate for existing installations, and adds the three `com.dingreminders` Play fingerprints recorded in the [security review](../preparation/security-review.md). [Play App Signing guidance](https://support.google.com/googleplay/android-developer/answer/9842756) calls for all three fingerprints with hybrid signing. HTTPS returned the association directly with status 200 and `application/json`, and the hosted association and synthetic `/setup` response matched the staged files. The separately hosted legacy APK retained SHA-256 `23e0f0613e264c4a9effc6533e61b6d4c83fca0c41f33f2512f871ab9043f561` and its signature matched the former association before and after publishing.

On the Pixel 9a (Android 17), Android identified Ding 1.0.3 (version 4) as installed by Google Play and reported the production host `verified` after re-verification. An ordinary browsable synthetic Setup URL cold-launched `com.dingreminders/com.myreminders.MainActivity`; the device was locked so review content remains to be checked. Running-start review and the uninstalled fallback, Play installation and reopening the original link remain unverified.

2 December 2026 completion: On the same Pixel 9a, Android 17, an ordinary browsable synthetic Reminder link cold-launched the Play-installed version 4 and displayed its name and one-time schedule on Review. A synthetic Medicine link delivered to the running activity displayed the name, instructions and schedule on Review. No item was saved. After the owner confirmed the `com.dingreminders` installation was disposable, it was uninstalled; an ordinary link opened Brave and displayed the hosted bilingual fallback. Its Google Play button opened the internal-test listing, and Play reinstalled the app. Android identified `com.android.vending` as installer and reported the host verified. Reopening the same synthetic Reminder URL via ordinary Android resolution cold-launched the app and showed the original proposal on Review. These are observed Android resolutions, not explicitly targeted intents. The unrelated `com.myreminders.dingpreview` installation was not uninstalled.
