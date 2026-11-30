# Assistant entry points for Ding

Status: ready-for-agent

## Problem Statement

People who use a phone assistant cannot readily ask it to prepare a Reminder or Medicine in Ding. They must switch to Ding and enter details themselves, even when they have already described their intent to an assistant.

## Solution

A person asks their Android phone's default assistant to prepare a Reminder or Medicine in Ding. The assistant collects the name and schedule, asking for missing details when supported, and opens Ding directly with a proposal. Ding helps complete missing required details, shows the proposal for review, and saves only after explicit user confirmation. Start with Gemini in English, investigate other default assistants, and record what is actually supported. Investigate external assistants and Spanish separately.

## User Stories

1. As a person using an Android assistant, I want to name Ding in my request, so that the assistant knows where to prepare my Reminder.
2. As a person using a default Android assistant, I want to speak or type my request, so that I can use my preferred interaction.
3. As a person creating a Reminder, I want the assistant to understand its name and schedule from a single request, so that I do not repeat information.
4. As a person creating a Medicine, I want the assistant to recognise when I mention a medicine or dosage, so that Ding proposes the appropriate type.
5. As a person giving an unspecific request, I want the proposal to default to Reminder, so that unrelated items are not labelled as Medicine.
6. As a person specifying dosage instructions, I want them included in the proposal, so that I can review what I said.
7. As a person who did not specify dosage instructions, I want them left empty, so that no instructions are invented.
8. As a person who omitted required details, I want the assistant to ask follow-up questions when supported, so that I can complete the request in conversation.
9. As a person asking for a reminder every morning, I want to be asked for a specific time, so that the schedule reflects my intent.
10. As a person using an assistant that cannot ask a follow-up question, I want Ding to let me supply missing required details, so that I can still complete the setup.
11. As a person using an assistant, I want Ding to open directly to my proposal without an extra link tap, so that moving into the app feels seamless.
12. As a person reviewing a proposal, I want to see its type, name, schedule and any supplied dosage instructions, so that I can catch mistakes.
13. As a person reviewing a proposal, I want to edit the details and type, so that I can correct misunderstandings.
14. As a person reviewing a proposal, I want to explicitly save it, so that no item is created without my confirmation.
15. As a person who cancels, I want no new item created, so that I remain in control.
16. As a person using Spanish, I want to request and review a reminder in Spanish, so that I can use my preferred language.
17. As a person using another assistant, I want to know whether it can hand a proposal to Ding, so that I understand the available options.
18. As a maintainer, I want a durable report of investigation, trials, sources and limitations, so that future decisions build on the evidence.
19. As a maintainer, I want the exact tested assistant, Android version, language and device configuration recorded, so that support claims reflect verification.

## Implementation Decisions

- Treat direct opening to Ding's proposal and review as the priority; a user-facing tappable setup link is a separate possible task, not the success criterion for the Android assistant work. Do not prejudge whether a link or another mechanism carries data internally.
- Investigate the Android default assistant ecosystem, starting with Gemini, and implement a verified English flow with a supported assistant. Do not assume all assistants use the same integration.
- Model incoming data as a proposal for one new Reminder or Medicine. A name and a concrete schedule are required for a complete proposal. An assistant should collect them before handoff when supported; Ding must be able to request missing required information when it is not.
- Recognise a Medicine when the user mentions medicine or dosage; otherwise default an unspecified type to Reminder. Never invent dosage instructions or recommend a dose. A user can correct the proposed type and details.
- Preserve explicit review and save in Ding; opening, editing or cancelling a proposal must not create or change an item.
- Reuse existing setup and scheduling behaviour where practical. The current setup-link contract rejects incomplete links, so supporting incomplete proposals must not silently weaken that contract without a deliberate separate decision.
- Preserve the existing domain behaviour for schedules, permissions, duplicates and local times. Do not silently invent a specific time for vague expressions such as morning.
- Maintain a repository report of investigation approaches, evidence, alternatives, failed attempts, limitations and reasons for decisions. Cite primary documentation and record exact tested device and assistant configuration.
- External assistant exploration, Spanish support and a potential user-facing link fallback are separate work items. No automatic background saving is implied.

## Testing Decisions

- Good tests verify observable user behaviour rather than internal parsing or implementation details. Prefer the existing app-level setup, review and save boundary; use narrower tests where required for meaningful integration and validation cases.
- Extend existing setup-link flow, app and setup tests where appropriate to verify complete and incomplete proposals, type and dosage handling, corrections, cancellation and explicit save. Preserve existing strict link validation.
- Verify actual end-to-end assistant invocation and Android app delivery on a suitable device or emulator, including the assistant's clarification behaviour, direct opening and final save. Record which aspects were observed and which remain unsupported or unverified; simulated intents alone do not establish assistant support.
- Check representative one-time and recurring schedules and an ambiguous time; verify no save before confirmation. Document limitations of test environment and assistant, account, language and region availability.

## Out of Scope

- Integration with ChatGPT or other external assistants, Spanish assistant support, and an extra-tap link fallback are separate tasks.
- Saving without confirmation, remote editing, medication or dosage recommendations, and claims of universal assistant support without evidence.

## Further Notes

- Existing setup links are versioned and strictly validated; the current hosted Android App Links association for the renamed package is tracked separately as release work. Investigate whether it affects any selected handoff, without assuming a link is required.
- Assistant capabilities may differ by platform, account, region and language; verify rather than infer. Keep real medicine details out of test examples and investigation logs.
