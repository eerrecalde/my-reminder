# 01: Set Ding's application ID

**What to build:** Ding uses the intended Play application ID and continues to build, schedule Reminders and handle Setup links correctly.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] Set the application ID to `com.dingreminders`, without assuming the source namespace also needs renaming; update ID-dependent configuration, scripts and tests.
- [ ] Verify the debug and signed release builds and applicable existing integration checks, including local Setup link handling. Follow the documented Android toolchain and repository workflow.
- [ ] Identify association and signing changes needed for Play-distributed Setup links and hand them to ticket 06; do not claim Play availability until confirmed.
- [ ] Record that no migration from the old application ID is required for existing users.
