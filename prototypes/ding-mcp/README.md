# Local Ding MCP prototype

This isolated stdio MCP server exposes `create_one_time_setup_link`, `create_daily_setup_link`, `create_weekday_setup_link`, `create_interval_setup_link` and `create_monthly_setup_link`. It accepts a non-blank `name`, a calendar `date` in `YYYY-MM-DD` format and a 24-hour `time` in `HH:MM` format. Date and time are interpreted in the recipient's local time zone. The tool returns a version 1 Ding Setup link; Ding defaults its alert mode to notification. Past dates remain reviewable but must be changed to a future time before saving. Other fields are not supported by this prototype.

The daily and selected-weekday tools accept `name`, `startDate` in `YYYY-MM-DD`, a non-empty array of unique 24-hour `times`, and an optional `endDate` on or after the start date. The weekday tool additionally requires a non-empty array of unique ISO `weekdays` (Monday = 1, Sunday = 7). For example: `{"name":"Water","startDate":"2099-06-01","times":["08:00","18:30"],"weekdays":[1,3,5],"endDate":"2099-06-30"}`. Pass that example to `create_weekday_setup_link`; omit `weekdays` when calling `create_daily_setup_link`.

The interval tool requires `name`, `startDate`, whole `hours` from 1 to 2147483647, an `anchor` in recipient-local `YYYY-MM-DDTHH:MM` format or `"now"`. A fixed anchor also requires the recipient’s IANA `timeZone` (ask if unknown); `endDate` is optional. For example: `{"name":"Water","startDate":"2099-01-01","hours":8,"anchor":"2099-01-01T09:00","timeZone":"Europe/London"}`. Intervals measure elapsed hours from the anchor. The server rejects anchors in a daylight-saving gap in the supplied zone. The time zone validates the anchor but is not included in the link: Ding interprets it in the recipient’s local time zone. `"now"` needs no time zone: a compatible Ding version resolves it when the recipient opens the link, rounds down to the minute and fixes it for review and saving. Older Ding versions reject this value.

The monthly tool requires `name`, `startDate`, unique `times`, `day` (1–31 or `"last"`), and `shortMonth` (`"last"` or `"skip"`); `endDate` is optional. For example: `{"name":"Monthly","startDate":"2099-01-01","times":["09:00"],"day":31,"shortMonth":"skip"}`. Dates, times and anchors are interpreted in the recipient's local time zone.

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

The first test uses an MCP SDK client over stdio and validates the returned URL with Ding's parser. It covers escaping, missing or invalid inputs and unsupported fields. The existing review-flow tests check that opening a recurring and one-time links present a proposal and saving requires the save action in English and Spanish. These automated checks do not establish how a particular external MCP client presents or opens links; that observation belongs to the later client-handoff ticket.
