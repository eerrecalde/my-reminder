# Ding MCP setup-link prototype

Status: ready-for-agent

## Problem Statement

A person using an MCP client cannot yet ask it to prepare a Ding Reminder and follow a setup link to review it in Ding. The client’s handling of the returned link, including whether it opens Ding automatically or requires a tap, is unverified. The available hosting and free hosting options for an MCP server also need investigation.

## Solution

Build an isolated, locally run standard MCP server prototype that accepts a Reminder name and explicit schedule details and returns a Ding setup link. The recipient opens the link, reviews the proposal and chooses whether to save it. Test the actual experience in ChatGPT, then investigate Gemini if the ChatGPT test succeeds. Investigate existing hosting and suitable free options, including Vercel, without deploying the prototype as part of this local-first scope.

## User Stories

1. As a person using an MCP client, I want to request a setup link for a Reminder by name, so that I can prepare it conversationally.
2. As a person creating a one-time Reminder, I want to provide a date and time, so that the proposal reflects my intended occurrence.
3. As a person creating a daily Reminder, I want to provide its start date and times, so that I can review the proposed daily schedule.
4. As a person creating a weekday Reminder, I want to select weekdays and times, so that the schedule matches my routine.
5. As a person creating an interval Reminder, I want to specify an interval and anchor, so that the schedule uses my intended cadence.
6. As a person creating a monthly Reminder, I want to select a day and short-month behaviour, so that the schedule reflects my choice in every month.
7. As a person creating a recurring Reminder, I want to provide an optional end date, so that a time-limited schedule can end as intended.
8. As a person using the tool, I want missing or invalid schedule information reported clearly, so that I can correct it without the server guessing.
9. As a person using the tool, I want the setup link to use Ding’s established format and recipient-local dates and times, so that Ding can interpret the proposal.
10. As a recipient, I want to review the proposed Reminder in Ding, so that I can check its details before saving.
11. As a recipient, I want saving to require my explicit action, so that a generated or opened link cannot create a Reminder automatically.
12. As a person with existing Reminders, I want the server to avoid Ding’s local database, so that the prototype cannot read or alter my local data.
13. As a ChatGPT user, I want the actual client’s link presentation and opening behaviour observed, so that I know whether I need to tap the link.
14. As a Gemini user, I want its behaviour investigated after a successful ChatGPT test, so that I can compare client experiences.
15. As the project owner, I want to know what hosting is already in use and whether it can run the server, so that I can evaluate reuse.
16. As the project owner, I want free hosting options and their relevant limits compared, including Vercel, so that I can choose a suitable future host.
17. As a developer, I want the prototype isolated from the app and runnable locally, so that the experiment does not change normal Ding behaviour.
18. As a reviewer, I want actual client observations distinguished from protocol assumptions and previous Android link tests, so that the evidence supports the conclusions.
19. As a tester, I want synthetic Reminder details and a disposable installation where appropriate, so that testing preserves real reminders and personal information.

## Implementation Decisions

- Implement a separate prototype MCP server with a standard MCP tool interface; do not depend on or access Ding’s local database.
- Reuse the existing version 1 setup-link contract and its supported one-time, daily, weekday, interval and monthly schedules. Include fields required for each schedule, including monthly short-month policy and interval anchor.
- Report missing, unsupported or invalid input clearly; do not invent missing schedule details. Use the existing setup-link defaults where the contract already defines them.
- Return the setup link as client-visible tool output. Do not claim that MCP mandates automatic navigation.
- Preserve the existing review and explicit-save flow. Neither producing nor opening a setup link saves a Reminder.
- Run locally first. If ChatGPT needs a reachable endpoint, investigate an appropriate temporary connection; account, permissions, device access or connection availability may constrain the test. Do not treat a mock client or simulated Android intent as evidence of actual ChatGPT behaviour.
- Test ChatGPT first; investigate Gemini only after a successful ChatGPT test. Record the client, platform, observed interaction, link destination, review outcome and any blockers.
- Investigate the existing Surge setup, whether it can host a dynamic MCP server, and suitable free hosting alternatives including Vercel. Record current limits, relevant eligibility restrictions and sources. No hosting deployment is required by this local-first spec.
- Use synthetic data; setup links reveal their contents to anyone holding them. Existing link handling and app identity remain unchanged unless separately authorized.

## Testing Decisions

- Good tests check externally observable behaviour and the existing contract, not internal implementation details.
- Prefer one high-level automated seam: call the MCP tool through a standard MCP client and validate its returned setup link against Ding’s existing parser. Cover each supported schedule, invalid and missing input, escaping, and schedule-specific fields.
- Use the existing setup-link, recurring-creation, interval-time-zone and setup-review flow tests as prior art. Reuse the existing review seam to verify the explicit-save boundary where needed.
- Perform a real ChatGPT client test and, only after success, investigate Gemini. Observe whether the user must tap and whether Ding’s review screen opens; do not save the test Reminder. Record any blocker rather than substituting protocol tests for client evidence.
- Existing Android link-resolution evidence is useful prior art but is not proof of MCP client behaviour. For Android work follow the documented local toolchain and disposable-device workflows.

## Out of Scope

- Automatically creating or saving Reminders; accessing or modifying Ding’s local database.
- Changes to Ding’s setup-link contract, Reminder storage, app identity or existing app workflows unless separately agreed.
- Production deployment, selection of a paid plan, production hosting migration, or changes to the existing Surge site.
- Claiming Gemini or ChatGPT behaviour without a real client observation; proceeding to Gemini before a successful ChatGPT test.

## Further Notes

Ding already defines a setup link as proposed settings for one new Reminder. Its existing contract documents recipient-local date and time semantics, the supported schedules and review before explicit save. A prior Android test established ordinary link resolution into the review screen, but did not establish MCP client behaviour. The existing domain is hosted in the owner’s Surge account; its account tier has not been established.
