# 01: Open a one-time Reminder through the Android assistant

**What to build:** A person can give a supported Android default assistant, starting with Gemini in English, a complete one-time Reminder request naming Ding. The assistant opens Ding directly with the proposal ready to review; the person explicitly saves it. Preserve the investigation in a durable repository report.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] Investigate Android assistant integrations, starting with Gemini, including discovery, direct app opening and the details they can pass. Record primary sources, alternatives, failed approaches, limitations and reasons for the chosen approach in a durable repository report.
- [ ] Verify a supported assistant accepts a spoken or typed request naming Ding and containing a name and a specific future date and time, and opens Ding directly to the matching proposal without a user tapping a link in the assistant conversation.
- [ ] The user can review and correct the proposed Reminder and explicitly save it. Opening, editing or cancelling creates or changes nothing.
- [ ] Verify actual assistant-to-Ding delivery and save, and record assistant, device configuration, Android version, language and relevant account or regional constraints. Simulated Android intents alone do not prove assistant support.
- [ ] Preserve existing setup-link validation and existing Reminder data and scheduling behaviour.
- [x] If access or platform limitations prevent direct opening, document the attempted approaches and evidence and leave affected criteria unchecked; a user-facing link fallback does not complete this ticket.

## Comments

30 November 2026: Documented the candidate integrations and access limitations in [the investigation report](../../../docs/android-assistant-investigation.md). No assistant invocation or delivery has been verified; the Play developer-account work remains open in the repository. The remaining criteria are not complete.

1 December 2026: Paused on branch `feature/assistant-one-time-reminder`. Ding is intended for adults, not children. The next independent step is to prepare and test a candidate app-side handoff; actual assistant invocation still needs the applicable Google account and app registration. No application code has been changed.

3 December 2026: Updated the branch with current `main` and added a candidate custom App Action using the current general Reminder model. A synthetic Android intent opened a complete proposal on cold and running starts on the disposable Android 16 emulator; opening and cancelling saved nothing. App-level tests cover correction, explicit save, and completing missing name, date or time; a vague time is not invented. This is not assistant verification. Android Studio and its Assistant plugin were not found locally; no preview or real assistant request was attempted. See the [investigation](../../../docs/android-assistant-investigation.md) for current account status and remaining steps. Criteria for actual assistant delivery and the finished flow remain unchecked.

4 December 2026: Prioritized Gemini and investigated AppFunctions. A prototype built but was not discoverable through the Android 16 emulator's AppFunction registry; the cause remains unconfirmed. Google requires Connected Apps Platform preview registration to test AppFunctions with Gemini. The unsuccessful prototype was removed; see the [investigation](../../../docs/android-assistant-investigation.md) for details. No real Gemini request has been verified and the relevant criteria remain unchecked.

4 December 2026, follow-up: Corrected the discovery query to use the installed package ID and restored an AppFunctions candidate. On a disposable Android 17 emulator, Android discovered and executed it; an integration test manually sent its returned immutable handoff, observed the requested review, and verified nothing was saved on opening. Google's testing agent reported AppFunctions unsupported on the Android 16 emulator. Neither result verifies a Gemini conversation. Tester preview registration, actual automatic opening, explicit save, and device/account/language evidence remain outstanding; see the [investigation](../../../docs/android-assistant-investigation.md).
