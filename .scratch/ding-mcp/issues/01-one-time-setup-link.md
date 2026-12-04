# 01: Generate a one-time Reminder setup link

**What to build:** Run an isolated local standard MCP server that accepts a Reminder name, date and time and returns a Ding setup link for review.

**Blocked by:** None (can start immediately).

Status: ready-for-agent

- [x] A standard MCP client can request a one-time setup link and Ding's existing parser accepts the resulting name, date and time, including correctly escaped characters.
- [x] Missing or invalid information produces a clear error without guessing schedule details.
- [x] Opening the generated link presents a proposal for review; saving requires an explicit action.
- [x] The server neither saves Reminders automatically nor accesses Ding's local database.
- [x] The prototype can be run locally and its use and verification are documented with synthetic data.

## Comments

Verified with synthetic data: the MCP SDK stdio client test checks Ding parser compatibility, escaping and invalid inputs; the existing English and Spanish Setup link flow tests verify review and explicit saving. The isolated server constructs URLs without connecting to the app or its database. Local setup and verification are documented in `prototypes/ding-mcp/README.md`. The full Jest suite, TypeScript check and lint passed. External MCP client handoff remains ticket 04.
