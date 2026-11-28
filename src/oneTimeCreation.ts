import type { DailyMedicineInput } from './reminderModel';
import { createSetupLink, parseSetupLink } from './setupLink';

import { alertModes, reminderTypes } from './creationRules';

export function createOneTimeProposal(input: {
  type: (typeof reminderTypes)[number];
  name: string;
  instructions: string;
  date: string;
  time: string;
  mode: (typeof alertModes)[number];
}): DailyMedicineInput | null {
  const proposal: DailyMedicineInput = {
    type: input.type,
    name: input.name.trim(),
    instructions: input.type === 'medicine' ? input.instructions.trim() : '',
    mode: input.mode,
    scheduleKind: 'daily',
    startDate: input.date,
    endDate: input.date,
    times: [input.time],
  };
  return parseSetupLink(createSetupLink(proposal));
}
