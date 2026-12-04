# 03: Generate interval and monthly setup links

**What to build:** Let an MCP client prepare a reviewable Ding Reminder with an interval or monthly schedule.

**Blocked by:** 01: Generate a one-time Reminder setup link.

Status: ready-for-agent

- [ ] A standard MCP client can request interval setup links with the required start date, interval and local anchor, and optional end date; Ding's parser accepts the intended settings.
- [ ] A standard MCP client can request monthly setup links with the required day, times and short-month policy, and optional end date; Ding's parser accepts the intended settings.
- [ ] Missing, invalid or incompatible schedule fields result in a clear error without guessing.
- [ ] Dates, times and anchors follow Ding's recipient-local setup-link contract, and the proposal remains subject to explicit save.
