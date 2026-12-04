# 03: Generate interval and monthly setup links

**What to build:** Let an MCP client prepare a reviewable Ding Reminder with an interval or monthly schedule.

**Blocked by:** 01: Generate a one-time Reminder setup link.

Status: ready-for-agent

- [x] A standard MCP client can request interval setup links with the required start date, interval and local anchor, and optional end date; Ding's parser accepts the intended settings.
- [x] A standard MCP client can request monthly setup links with the required day, times and short-month policy, and optional end date; Ding's parser accepts the intended settings.
- [ ] Missing, invalid or incompatible schedule fields result in a clear error without guessing.
- [x] Dates, times and anchors follow Ding's recipient-local setup-link contract, and the proposal remains subject to explicit save.

## Comments

Verified through the standard MCP SDK client and Ding parser with synthetic interval and monthly links, recipient-local fields, optional end dates and invalid or incompatible inputs. Existing English and Spanish recurring Setup link flow tests verify review and explicit saving. The full JavaScript suite, typecheck, lint, translation check, Android unit tests and debug build passed. External client handoff remains ticket 04.

The server does not know the recipient’s time zone, so it cannot detect a local interval anchor in a daylight-saving gap. Ding rejects such an anchor when opening the link. Resolving this remaining invalid-input case requires a decision about supplying the recipient’s time zone; it is not verified by the current checks.
