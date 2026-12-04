# Local Ding MCP prototype

This isolated stdio MCP server exposes `create_one_time_setup_link`. It accepts a non-blank `name`, a calendar `date` in `YYYY-MM-DD` format and a 24-hour `time` in `HH:MM` format. Date and time are interpreted in the recipient's local time zone. The tool returns a version 1 Ding Setup link; Ding defaults its alert mode to notification. Past dates remain reviewable but must be changed to a future time before saving. Other schedules and fields are not supported by this prototype.

## Run locally

With Node.js 22.13+, 24.3+ or 26+, from the repository root:

```sh
npm ci
node prototypes/ding-mcp/server.cjs
```

The last command starts an MCP server on standard input/output; it expects a standard MCP client, not interactive shell input. Configure a local stdio MCP client to start `node` with the absolute path to `prototypes/ding-mcp/server.cjs` as its argument. For example, the command and arguments can be represented as:

```json
{ "command": "node", "args": ["/absolute/path/to/pill-reminder-v2/prototypes/ding-mcp/server.cjs"] }
```

Ask the client to call `create_one_time_setup_link` with synthetic data, for example `{"name":"Café & tea 💧","date":"2099-06-30","time":"09:15"}`. Open the returned link on a device with Ding installed to review the proposal. Saving requires a separate action in Ding; do not save the synthetic example. A client may show the link for the user to open; automatic navigation is not guaranteed. The link contains its contents in readable form, so use synthetic data when testing and avoid sharing private details.

The server only constructs links: it does not connect to Ding or access its local database. It has no network listener and is not a hosting deployment.

## Verify

After installing dependencies as above, run:

```sh
npm test -- --runInBand __tests__/dingMcp.test.js __tests__/SetupLinkFlow.test.tsx
npm run typecheck
```

The first test uses an MCP SDK client over stdio and validates the returned URL with Ding's parser. It covers escaping, missing or invalid inputs and unsupported fields. The existing review-flow tests check that opening a one-time link presents a proposal and saving requires the save action in English and Spanish. These automated checks do not establish how a particular external MCP client presents or opens links; that observation belongs to the later client-handoff ticket.
