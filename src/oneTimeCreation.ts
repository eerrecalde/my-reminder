import type { ReminderInput } from './reminderModel';
import { createSetupLink, parseSetupLink } from './setupLink';

import { alertModes } from './creationRules';

export function createOneTimeProposal(input: {
  name: string;
  instructions: string;
  date: string;
  time: string;
  mode: (typeof alertModes)[number];
}): ReminderInput | null {
  if (input.instructions.length > 2000) return null;
  const proposal: ReminderInput = {
    name: input.name.trim(),
    instructions: input.instructions.trim(),
    mode: input.mode,
    scheduleKind: 'daily',
    startDate: input.date,
    endDate: input.date,
    times: [input.time],
  };
  return parseSetupLink(createSetupLink(proposal));
}
