# 03: Generate interval and monthly setup links

**What to build:** Let an MCP client prepare a reviewable Ding Reminder with an interval or monthly schedule.

**Blocked by:** 01: Generate a one-time Reminder setup link.

Status: ready-for-agent

- [x] A standard MCP client can request interval setup links with the required start date, interval and local anchor, and optional end date; Ding's parser accepts the intended settings.
- [x] A standard MCP client can request monthly setup links with the required day, times and short-month policy, and optional end date; Ding's parser accepts the intended settings.
- [x] Missing, invalid or incompatible schedule fields result in a clear error without guessing.
- [x] Dates, times and anchors follow Ding's recipient-local setup-link contract, and the proposal remains subject to explicit save.

## Comments

Verified through the standard MCP SDK client and Ding parser with synthetic interval and monthly links, recipient-local fields, optional end dates and invalid or incompatible inputs. Existing English and Spanish recurring Setup link flow tests verify review and explicit saving. The full JavaScript suite, typecheck, lint, translation check, Android unit tests and debug build passed. External client handoff remains ticket 04.

The interval tool requires the recipient’s IANA time zone to detect anchors in a daylight-saving gap; MCP client tests cover missing and invalid zones, gap rejection, and validation independent of the server time zone. The setup link remains recipient-local and does not encode a time zone.

Review identified a further edge case: a whole recipient-local calendar date can be skipped by a time-zone transition (for example 2011-12-30 in Pacific/Apia). Ding rejects such a date, but the server currently validates calendar dates independently of the recipient zone; The user accepted this rare limitation on 4 December 2026; Ding rejects the invalid link rather than guessing.

A recipient can also use `anchor=now`: Ding resolves it at link opening to the current minute, then preserves it through review and explicit save. English and Spanish review-flow tests and MCP-to-parser tests pass. Older Ding versions reject this new value, and the MCP result warns the client.
