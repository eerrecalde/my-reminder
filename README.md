# Ding

An offline general-purpose Android reminder app with optional Details, built with React Native, TypeScript and Kotlin. It supports Android 8.0 (API 26) and later. The app is named **Ding** in English and Spanish.

The current Reminder model has no type field. Database upgrades retain the older schema steps so existing installations can reach version 22, which removes the obsolete type columns while retaining reminders, alarms and occurrences. The medicine-named database, tables and bridge identifiers still support shared reminder infrastructure.

Ding uses the application ID `com.dingreminders`. There are no existing user installations requiring migration from the former `com.myreminders` ID; Android treats the two IDs as separate apps.

## Local setup

- Install Node.js 22.13+ (22.x), 24.3+ (24.x), or 26+, npm, and JDK 17. Set `JAVA_HOME` to the JDK.
- In Android Studio's SDK Manager, install Android SDK Platform 37.0 (Android 17), Build-Tools 37.0.0 and 36.0.0, Platform-Tools, NDK (Side by side) 27.1.12297006, and CMake 3.22.1. Accept the SDK licences in the SDK Manager.
- Set `ANDROID_HOME` to the SDK path shown in Android Studio and add `$ANDROID_HOME/platform-tools` to your `PATH`. On macOS, the usual SDK path is `$HOME/Library/Android/sdk`.
- Run `npm ci` from the repository root.

On Emiliano's Mac, the existing JDK 17 is at `~/Library/Android/jdk17`. For Android builds and tests in a shell where `JAVA_HOME` is not already set, use:

```sh
export JAVA_HOME="$HOME/Library/Android/jdk17"
export ANDROID_HOME="$HOME/Library/Android/sdk"
```

See the [React Native environment guide](https://reactnative.dev/docs/set-up-your-environment) for platform-specific setup. Use the SDK versions listed above for this repository.

## Build and check on a phone

1. Enable Developer options and USB debugging on an Android 8.0+ phone. Connect it with a USB data cable, unlock it, and accept the debugging prompt. Run `adb devices` and check that the phone is listed as `device`.
2. Set up release signing as described below, then build the APK with its JavaScript bundle from the repository root.

   ```sh
   cd android
   ./gradlew :app:assembleRelease
   cd ..
   ```

   On Windows, use `gradlew.bat` in place of `./gradlew`. A release build fails if its signing credentials are missing or its keystore is inside the repository. Debug builds do not require these credentials.

3. Install and open the app.

   ```sh
   adb install -r android/app/build/outputs/apk/release/app-release.apk
   adb shell am start -W -n com.dingreminders/com.myreminders.MainActivity
   ```

   If multiple devices are listed, add `-s <serial>` after `adb` in both commands. Check that **Ding** is visible in the app. This APK runs independently of Metro.

## Private release signing and distribution

Emiliano owns the release key. Keep the keystore outside this repository, restrict access to it and store its passwords and alias in a password manager. Generate a dedicated key once with JDK 17, for example `keytool -genkeypair -v -keystore /secure/path/my-reminders.keystore -alias my-reminders -keyalg RSA -keysize 4096 -validity 10000`; keytool prompts for passwords and identity. Do not use the checked-in debug key or a disposable test key for family releases. Keep an encrypted backup of the keystore, its passwords and alias in a separate secure location under Emiliano's control. Test restoration to another protected location and compare the restored certificate fingerprint with the original using `keytool -list -v -keystore /secure/path/my-reminders.keystore -alias my-reminders`.

On Emiliano's Mac, the local release-build helper is `scripts/build-release.local.sh`. When it is present, run it from the project root:

```sh
./scripts/build-release.local.sh
```

It configures the existing JDK and Android SDK, prompts privately for the keystore and key passwords, removes any previous release APK, runs the same Gradle release build shown above, and verifies that the APK is signed with the configured release key. It writes `android/app/build/outputs/apk/release/app-release.apk`. Increase `versionCode` before each distributed update as described below. The helper is local to this Mac and ignored by Git, so it will not be present in a fresh checkout. Keep any backup separate from the protected keystore and passwords. If the helper is missing, use the manual steps below.

For a manual build, in the build shell set `MY_REMINDERS_KEYSTORE` to the absolute path of the keystore and `MY_REMINDERS_KEY_ALIAS` to its alias. Supply `MY_REMINDERS_STORE_PASSWORD` and `MY_REMINDERS_KEY_PASSWORD` securely (for example, read them without echo into shell variables, then export them); do not put passwords in command history, project files, logs or CI. Run the release build above. Clear these environment variables afterwards. If a build fails, do not distribute an APK left over from an earlier build.

Before distributing, verify the actual APK with `"$ANDROID_HOME/build-tools/37.0.0/apksigner" verify --verbose --print-certs android/app/build/outputs/apk/release/app-release.apk` and compare its SHA-256 certificate fingerprint with the recorded release-key fingerprint. Keep that fingerprint alongside the encrypted backup, separately from the passwords. The setup-link fallback currently offers the verified APK as a public download; for private distribution, share it only with the intended testers. Increase `versionCode` in `android/app/build.gradle` for each distributed update and update `versionName` as appropriate. Subsequent APKs must keep the same application ID and signing key to install as updates and retain reminders and schedules. A lost key prevents ordinary same-key updates; restore it from the encrypted backup. A build signed with the debug key or a different key cannot update an installation signed with the release key.

## Play internal releases

For a Play update, increase `versionCode` and update `versionName` in `android/app/build.gradle`, run the release checks, then provide the same protected signing environment variables described above and run `(cd android && ./gradlew --no-configuration-cache :app:bundleRelease)`. Remove any previous `android/app/build/outputs/bundle/release/app-release.aab` before building; do not upload a stale artifact after a failed build. Check the resulting AAB signature with `"$JAVA_HOME/bin/jarsigner" -verify android/app/build/outputs/bundle/release/app-release.aab` and compare `"$JAVA_HOME/bin/keytool" -printcert -jarfile android/app/build/outputs/bundle/release/app-release.aab` with the upload certificate in Play Console. Record the source revision, version and SHA-256 hash. Do not put passwords in files, logs or shell history.

Emiliano owns the existing private-release key, which is also Ding's Play upload key. Google manages separate app-signing keys for Play-delivered APKs; compare delivered APK certificates with Play Console, including the hybrid certificates used on Android 17. The upload certificate is not the Play app-signing certificate. Request an upload-key reset through Play if necessary, following [Google's signing instructions](https://support.google.com/googleplay/android-developer/answer/9842756). Play automatic protection modifies delivered APKs and adds an installer check; its behaviour and data practices must be included in the release and privacy review. Keep configuration cache disabled for release builds unless the handling of signing credentials in cached configuration has been reviewed.

## Develop and test

For live editing, run `npm start` in one terminal and `npm run android` in another with the phone connected. If the debug build cannot reach Metro over USB, run `adb reverse tcp:8081 tcp:8081` and reopen the app.

Run `npm run typecheck`, `npm run lint`, and `npm test -- --runInBand` to check the TypeScript project.
Jest runs in the `Europe/London` time zone so the daylight-saving schedule tests run consistently on every host.
For every change also run `npm run translations:check` and, with the local Android setup, `(cd android && ./gradlew :app:testDebugUnitTest :app:assembleDebug)`. These are unit tests and a build, not device-level checks.

GitHub Actions runs TypeScript, ESLint, Jest and translation checks on pushes and pull requests. A separate job uses Node 22, JDK 17 and the SDK components listed above to run Android unit tests and assemble a debug APK. These checks need no release signing credentials. Emulator instrumentation, physical-device checks and release signing verification remain separate from routine CI; see the sections below and the release instructions.

Translations are maintained in `src/translations/en.json` and `src/translations/es.json`. After changing them, run `npm run translations:generate` to update Android resources and `npm run translations:check` to check completeness and generated output. Release builds also run this check. English is the fallback for missing text.

## Routine Android tests

Use a disposable Android emulator for day-to-day Android changes. The emulator tests can install or replace the app and change its permissions, alarms and data; reserve the `pill_reminder_test` virtual device for disposable test data. Never run the instrumentation suite against a phone containing data to keep.

Create an Android 36 Google APIs virtual device named `pill_reminder_test` in Android Studio's Device Manager (use an ARM64 image on Apple Silicon). With the SDK and JDK configured as above, start it and identify its serial:

```sh
"$ANDROID_HOME/emulator/emulator" -avd pill_reminder_test
"$ANDROID_HOME/platform-tools/adb" devices -l
```

In another terminal, run the test script with the emulator serial shown by `adb`:

```sh
ANDROID_SERIAL=emulator-5554 ./scripts/test-android-emulator.sh
```

For everyday Android changes, select a relevant instrumentation class or method (quote a method selector to protect `#` from the shell):

```sh
ANDROID_SERIAL=emulator-5554 ./scripts/test-android-emulator.sh com.myreminders.MedicineRepositoryTest
ANDROID_SERIAL=emulator-5554 ./scripts/test-android-emulator.sh 'com.myreminders.CreateEditIntegrationTest#createAndEditReminderThroughAppRegistersItsSchedule'
```

Choose tests from `android/app/src/androidTest/java/com/myreminders`: use `MedicineRepositoryTest` for storage and upgrades, `CreateEditIntegrationTest` for the app-to-schedule path, the channel integration and delivery tests for notification access, `ReminderSoundsTest` for sound choices, and relevant `ReminderFoundationTest` methods for scheduling, recovery, Alarm delivery and display behaviour. Check British English and Latin American Spanish where applicable. A focused run gives confidence only in the selected tests. Run the full command with no selector at release checkpoints, before private distribution, and after significant cross-cutting changes to scheduling, recovery, storage, notification delivery or shared Android behaviour.

Both modes check the serial and virtual-device name, build the app and test APKs, install them on that emulator only, enable reminder permissions there, and run instrumentation. They report failed, empty or incomplete runs as errors. The recovery test requires the test installation to have no saved reminders. A disposable emulator can be reset using Device Manager if necessary; resetting deletes its data.

On 25 November 2026 on Emiliano's Mac, the four JavaScript checks above took 11.4 seconds combined; Android unit tests with all Gradle tasks rerun took 16.4 seconds. The initial full 65-test Android 16 emulator run took 515.3 seconds in instrumentation (552.9 seconds including build and setup), with one failure in `languagePreferencePersistsAndSystemFallsBackToEnglish`. The same assertion has failed intermittently in an earlier full run; its cause remains unconfirmed. The longest tests were `activeAlarmStaysVisibleThroughDisplaySleep` (153.5 seconds, including the two-minute wake limit), `androidDeliversNewScheduleKindsForBothTypes` (112.2 seconds, waiting for scheduled deliveries), and `lockedAlarmCanBeSnoozedAndAnsweredAfterUnlock` (59.6 seconds). The corrected full workflow subsequently passed all 65 tests in 503.6 seconds (506.2 seconds including setup). The focused repository class ran 17 tests in 3.1 seconds including setup; the documented create/edit method took 8.3 seconds including setup. A temporary deliberately failing assertion produced a nonzero script exit and was removed. Times vary with builds, emulator state and schedule alignment. These are emulator results, not physical-device checks.

The emulator is suitable for routine UI, storage, permission, scheduling and recovery checks, but simulated delivery and recovery are not proof of real phone behaviour. Physical-device checks are grouped at the [daily-use checkpoint](.scratch/pill-reminder/issues/06b-daily-use-device-checkpoint.md) and the [private-test checkpoint](.scratch/pill-reminder/issues/12-private-android-test.md).

## Web Setup link creator

Run `npm run web:build` after changing the web creator or shared Setup link code; the generated `web/create/creator.js` is committed so the static site can be deployed without a server build. Run `npm run web:typecheck` as well as the regular project checks. Serve `web` locally to preview `/create/`. Keep `web/setup.html` and `.well-known/assetlinks.json` when deploying, and preserve the separately distributed APK: a site deployment replaces the hosted contents.
