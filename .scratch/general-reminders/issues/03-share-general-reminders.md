# 03: Share general reminders through setup links

**What to build:** A person can create a general Reminder setup link in the app or web creator, optionally include multiline Details, and share it with a recipient who reviews the proposal before saving.

**Blocked by:** 01: Create and edit general reminders with Details.

**Status:** ready-for-agent

- [x] App and web creation use the general Reminder model without a Medicine choice and generate links without a medicine type.
- [x] Optional Details, including Unicode and line breaks, round-trip safely through links and are shown to the recipient before saving; blank Details also work.
- [x] App, web and parser apply consistent Details validation and a reasonable common length limit; links retain supported schedule and alert choices.
- [x] The sharing flow warns that anyone with a link can read its contents, including Details; opening a link never saves without confirmation.
- [x] Obsolete medicine-specific setup-link formats and parser branches are removed without compatibility handling; update current setup-link documentation.
- [x] Existing link-flow and web tests cover generation, parsing, escaping, validation, review and saving in English and Spanish.
