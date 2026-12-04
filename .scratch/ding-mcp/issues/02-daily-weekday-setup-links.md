# 02: Generate daily and weekday setup links

**What to build:** Let an MCP client prepare a reviewable Ding Reminder with a daily or selected-weekday schedule.

**Blocked by:** 01: Generate a one-time Reminder setup link.

Status: ready-for-agent

- [ ] A standard MCP client can request daily and selected-weekday setup links, including a start date, times and optional end date; Ding's parser accepts the intended settings.
- [ ] Missing, invalid or incompatible schedule fields result in a clear error without guessing.
- [ ] Dates and times follow Ding's recipient-local setup-link contract, and the proposal remains subject to explicit save.
