# Setup links, version 1

A setup link proposes one new item. Opening it never saves or changes an item; the recipient reviews it and chooses whether to save. Anyone with the link can read its contents. Do not include real personal information in examples. The link does not verify who sent it and does not expire automatically.

The production address is `https://ding-reminders.surge.sh/setup`. The domain is hosted in the owner’s Surge account; Android resolution has been verified on the disposable emulator as recorded below. For intent testing before then, use the reserved test address `https://setup-links.example.com/setup`; it is not a hosted fallback.

Append these query parameters, separated by `&`. Encode each value using UTF-8 percent encoding (for example, a space as `%20` and `:` as `%3A`); `+` also represents a space. Each parameter may occur only once. Unknown parameters, unsupported versions and invalid values are rejected.

| Parameter | Required | Value |
| --- | --- | --- |
| `v` | Yes | `1` |
| `name` | Yes | Non-blank item name |
| `date` | One-time only | Local calendar date `YYYY-MM-DD` |
| `time` | One-time only | Local 24-hour time `HH:MM` |
| `mode` | No | `notification` (default) or `alarm` |
| `details` | No | Optional multiline plain text, at most 2,000 UTF-16 code units; blank is equivalent to absent |

For recurring schedules omit `date` and `time` and use the following fields instead. Fields for a different schedule are rejected.

| Parameter | Required | Value |
| --- | --- | --- |
| `schedule` | Yes | `daily`, `weekday`, `interval` or `monthly` |
| `start` | Yes | Local start date `YYYY-MM-DD` |
| `end` | No | Inclusive local end date `YYYY-MM-DD`, on or after `start` |
| `times` | Daily, weekday, monthly | Comma-separated distinct local 24-hour times `HH:MM` |
| `weekdays` | Weekday | Comma-separated distinct ISO weekday numbers, Monday `1` through Sunday `7` |
| `hours` | Interval | Whole hours from `1` to `2147483647` |
| `anchor` | Interval | Local reference date and time `YYYY-MM-DDTHH:MM`, or `now` (requires a Ding version supporting this value) |
| `day` | Monthly | Day of month `1`–`31` or `last` |
| `shortMonth` | Monthly | `last` to use the last day, or `skip` to skip a short month |

Dates, times and interval anchors use the recipient's local time zone. Interval occurrences are spaced by elapsed hours from the local anchor. `anchor=now` resolves when Ding opens the link to the current instant rounded down to the minute. The review shows that concrete anchor, which remains fixed when saving; opening the link again resolves it again. Older Ding versions reject `anchor=now`. A past one-time date remains reviewable but must be changed to a future time before saving. A past recurring start is allowed; only future occurrences are scheduled. An ended recurring schedule needs an end date that permits a future occurrence. Temporal validity is rechecked on save.

Examples:

```text
https://ding-reminders.surge.sh/setup?v=1&name=Drink%20water&date=2099-06-30&time=09%3A15
https://ding-reminders.surge.sh/setup?v=1&name=Example&details=Example%20details%0ASecond%20line&date=2099-06-30&time=09%3A15&mode=alarm
https://ding-reminders.surge.sh/setup?v=1&name=Water&schedule=daily&start=2099-01-01&times=09%3A00%2C18%3A00
https://ding-reminders.surge.sh/setup?v=1&name=Exercise&schedule=weekday&start=2099-01-01&times=09%3A00&weekdays=1%2C3%2C5
https://ding-reminders.surge.sh/setup?v=1&name=Example&schedule=interval&start=2099-01-01&hours=8&anchor=2099-01-01T09%3A00
https://ding-reminders.surge.sh/setup?v=1&name=Example&schedule=monthly&start=2099-01-01&times=09%3A00&day=31&shortMonth=skip
```

### Duplicate warning

Before saving an incoming setup, names are compared after Unicode NFC normalization,
trimming, collapsing whitespace and lowercasing. Schedules compare kind, start and end
dates, and the fields relevant to that kind. Times and weekdays are unordered sets;
intervals compare their hours and anchor; monthly schedules compare their day and,
for days 29–31, short-month policy. Details, alert mode and the link itself
are not part of the match. A matching item prompts the recipient to cancel or add a
separate item.

### Hosting and Android verification

The fallback source is `web/setup.html`, served at Surge’s clean `/setup` URL. It provides English and Spanish Google Play installation guidance and asks recipients to reopen the original link after installation. Internal testers must first join using their invitation; Play availability is limited to the internal track until a broader release. The former `com.myreminders` association and its APK remain available for existing installations at `/ding-reminders-legacy.apk`. The current direct APK at `/ding-reminders.apk` is signed with the release key; it cannot update a Play-installed app signed with Google's different app-signing key.

Retain `ding-reminders.surge.sh` in the owner's Surge account. If the hostname changes, update the link generator, Android intent filter, parser, examples and hosting together. Publish a staging directory containing the contents of `web/`, the verified current release APK named `ding-reminders.apk`, and the preserved former APK named `ding-reminders-legacy.apk`. Do not publish `web/` alone: a Surge deployment replaces the previous contents and would remove the APKs. Keep APKs out of version control. After deployment, compare both downloaded APK checksums with the verified local files and check the hosted association again. The `.surgeignore` exceptions include the otherwise ignored `.well-known` directory. Maintain `web/.well-known/assetlinks.json` with the `delegate_permission/common.handle_all_urls` relation and the signing fingerprints of distributed apps. Retain the former package association for existing installations. For `com.dingreminders`, include the direct release key and all three Play app-signing certificate fingerprints: the classical key for older Android and both hybrid keys for Android 17 and later, as directed by [Play App Signing guidance](https://support.google.com/googleplay/android-developer/answer/9842756). Obtain the direct APK fingerprint with `"$ANDROID_HOME/build-tools/37.0.0/apksigner" verify --print-certs path/to/app.apk`. A production association must contain the distributed APK's signing fingerprint; do not publish the debug fingerprint as a substitute. A separate test hostname must contain the test APK's fingerprint. See [Android's website association guide](https://developer.android.com/training/app-links/configure-assetlinks).

After publishing, check `https://ding-reminders.surge.sh/.well-known/assetlinks.json` returns HTTP 200 directly over HTTPS, with `Content-Type: application/json`, and contains the intended package and certificate fingerprint. Confirm `/setup` serves the fallback with a synthetic query string. On a disposable Android installation, verify domain association with Android's App Links tools and open synthetic Reminder links through Android's ordinary URL resolution on cold launch and while the app is running; uninstall the disposable app and verify the browser opens the fallback. Do not treat an explicitly targeted intent or simulated delivery as proof of verified resolution.

If the product is renamed or moves to a new domain, retain the original domain, HTTPS hosting and its association with the same application ID and the signing certificates of distributed updates. Keep supported setup links aligned with the current format. Keep any new host aligned across generation, handling, fallback and association too.

Verification on 28 November 2026: the production `/setup` URL returned HTTP 200 for a synthetic Reminder query, and `/.well-known/assetlinks.json` returned HTTP 200 directly over HTTPS as `application/json`; its fingerprint matched the confirmed release-signed APK. On the disposable `pill_reminder_test` emulator (Android 16, API 36), Android reported `ding-reminders.surge.sh` as verified for that APK. An ordinary browsable HTTPS intent for a synthetic Reminder cold-launched `com.myreminders/.MainActivity`; a synthetic Medicine intent was delivered to the already running activity. These were Android URL resolution checks, not explicitly targeted intents. With the app uninstalled, the same kind of intent opened Chrome; after first-run setup, the user confirmed the fallback page appeared. The hosted page was also visually inspected in desktop Chrome.

On 28 November 2026, the public download matched the verified release APK by SHA-256. Desktop Chrome started the download automatically and displayed both fallback buttons. With Ding uninstalled on the disposable Android 16 `pill_reminder_test` emulator, an ordinary synthetic setup link opened Chrome and downloaded the APK. Installation still requires Android approval, and the original setup link must be reopened after installation.

On 2 December 2026, the Play association and Play fallback were published and verified on a Pixel 9a running Android 17. Android verified the host for Play-installed Ding 1.0.3; ordinary synthetic links opened a Reminder review on cold start and a Medicine review in the running app. With the disposable Ding installation removed, the same Reminder URL opened the bilingual fallback in Brave. Its Play button led to the internal-test listing; after Play reinstallation, reopening the same URL showed the original Reminder review. No test item was saved. [Ticket 06](../.scratch/ding-play-release/issues/06-verify-play-setup-links.md) records the certificate and host evidence.
