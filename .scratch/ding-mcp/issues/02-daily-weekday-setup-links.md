# 02: Generate daily and weekday setup links

**What to build:** Let an MCP client prepare a reviewable Ding Reminder with a daily or selected-weekday schedule.

**Blocked by:** 01: Generate a one-time Reminder setup link.

Status: ready-for-agent

- [x] A standard MCP client can request daily and selected-weekday setup links, including a start date, times and optional end date; Ding's parser accepts the intended settings.
- [x] Missing, invalid or incompatible schedule fields result in a clear error without guessing.
- [x] Dates and times follow Ding's recipient-local setup-link contract, and the proposal remains subject to explicit save.

## Comments

Verified using the standard MCP SDK client and Ding parser for daily and selected-weekday links, including recipient-local values, optional end dates, escaping, and invalid or incompatible fields. Existing English and Spanish recurring Setup link flow tests verify review and explicit saving. The MCP server only constructs links; external client handoff remains ticket 04.
