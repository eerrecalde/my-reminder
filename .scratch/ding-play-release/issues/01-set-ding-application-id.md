# 01: Set Ding's application ID

**What to build:** Ding uses the intended Play application ID and continues to build, schedule Reminders and handle Setup links correctly.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [x] Set the application ID to `com.dingreminders`, without assuming the source namespace also needs renaming; update ID-dependent configuration, scripts and tests.
- [x] Verify the debug and signed release builds and applicable existing integration checks, including local Setup link handling. Follow the documented Android toolchain and repository workflow.
- [x] Identify association and signing changes needed for Play-distributed Setup links and hand them to ticket 06; do not claim Play availability until confirmed.
- [x] Record that no migration from the old application ID is required for existing users.

## Verification

On 29 November 2026, TypeScript, ESLint, all 219 Jest tests, translations, Android unit tests and the debug build passed. A release APK built with a temporary disposable test key; apksigner verified its signature and aapt reported `com.dingreminders`. This is not a Play-signed or distribution artifact. On the disposable Android 16 (API 36) emulator, the create/edit Reminder integration test registered its schedule. A synthetic Reminder Setup link explicitly targeted to the app cold-started its review screen with the expected name and schedule; this does not verify domain association. Ticket 06 records the hosted association and Play signing handoff. The product decision confirms no existing user installation requires migration from the former ID; Play availability remains unconfirmed.

The updated restart-delivery script passed on the same emulator: Android delivered both test notifications after a receiver process restart and retained future alarms. The boot-recovery script failed twice: fewer than two reminder alarms were found after reboot, though Android started the recovery receiver. The same script also failed with the former application ID built from `main` on the same emulator. At that point the cause was unconfirmed and no successful reboot or permission-recovery result was claimed. The disposable installations were cleared.

A temporary diagnostic showed recovery observed exact-alarm access but notifications disabled at boot and therefore did not register alarms. Separately, on this emulator `POST_NOTIFICATIONS` changed from granted before reboot to denied afterwards. The cause of the permission change remains unconfirmed; the diagnostic code was removed. This comparison does not establish a product regression or prove recovery under normal notification access.

Follow-up on 29 November 2026: the emulator retained notification permission across reboot after a 20-second wait; without the wait it was denied after reboot. The boot-recovery script now waits before rebooting. With that change, the complete script passed on the disposable Android 16 emulator: it observed a real reboot, two restored future alarms, and restoration after exact-alarm access was re-enabled. The earlier failed attempts remain recorded above.
