# 01: Generate a one-time Reminder setup link

**What to build:** Run an isolated local standard MCP server that accepts a Reminder name, date and time and returns a Ding setup link for review.

**Blocked by:** None (can start immediately).

Status: ready-for-agent

- [ ] A standard MCP client can request a one-time setup link and Ding's existing parser accepts the resulting name, date and time, including correctly escaped characters.
- [ ] Missing or invalid information produces a clear error without guessing schedule details.
- [ ] Opening the generated link presents a proposal for review; saving requires an explicit action.
- [ ] The server neither saves Reminders automatically nor accesses Ding's local database.
- [ ] The prototype can be run locally and its use and verification are documented with synthetic data.
