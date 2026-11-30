# 02: Support Medicines, recurring schedules and clarification

**What to build:** A person can ask the supported Android assistant to prepare a recurring Reminder or a Medicine, clarify missing details, and review and explicitly save the result in Ding.

**Blocked by:** 01: Open a one-time Reminder through the Android assistant.

**Status:** ready-for-agent

- [ ] A supported assistant can open Ding directly to review a recurring Reminder or Medicine with the details provided by the user.
- [ ] A request mentioning medicine or dosage can propose a Medicine; an unspecified type defaults to Reminder. Dosage instructions supplied by the user are preserved and never invented. The user can correct type and details before saving.
- [ ] The assistant asks for missing required details when supported; otherwise Ding allows the user to supply them. An ambiguous time such as “morning” is clarified rather than silently assigned a time.
- [ ] Verify a real assistant-to-Ding flow for representative recurring and Medicine requests, including clarification where supported and explicit save. Record tested configurations and any limitations in the investigation report.
- [ ] Preserve existing strict rejection of incomplete setup links; supporting incomplete assistant proposals does not silently weaken that contract.
