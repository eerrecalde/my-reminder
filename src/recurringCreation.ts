import type { DailyMedicineInput } from './reminderModel';
import { createSetupLink, parseSetupLink } from './setupLink';

export function createRecurringProposal(input: {
  type: DailyMedicineInput['type'];
  name: string;
  instructions: string;
  mode: DailyMedicineInput['mode'];
  scheduleKind: 'daily' | 'weekday';
  startDate: string;
  endDate: string;
  times: string[];
  weekdays: number[];
}): DailyMedicineInput | null {
  return parseSetupLink(createSetupLink({
    ...input,
    name: input.name.trim(),
    instructions: input.type === 'medicine' ? input.instructions.trim() : '',
  }));
}
