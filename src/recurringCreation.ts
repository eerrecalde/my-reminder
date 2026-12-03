import { isIntervalHours } from './creationRules';
import type { DailyMedicineInput } from './reminderModel';
import { createSetupLink, parseSetupLink } from './setupLink';

export function createRecurringProposal(input: {
  type: DailyMedicineInput['type'];
  name: string;
  instructions: string;
  mode: DailyMedicineInput['mode'];
  scheduleKind: 'daily' | 'weekday' | 'monthly';
  monthlyDay?: number | null;
  shortMonthPolicy?: DailyMedicineInput['shortMonthPolicy'];
  startDate: string;
  endDate: string;
  times: string[];
  weekdays: number[];
}): DailyMedicineInput | null {
  if (input.instructions.length > 2000) return null;
  return parseSetupLink(
    createSetupLink({
      ...input,
      name: input.name.trim(),
      instructions: input.instructions.trim(),
    }),
  );
}

/** Keep the anchor as wall time until the recipient opens the link. */
export function createIntervalProposalLink(input: {
  type: DailyMedicineInput['type'];
  name: string;
  instructions: string;
  mode: DailyMedicineInput['mode'];
  startDate: string;
  endDate: string;
  hours: string;
  anchorDate: string;
  anchorTime: string;
}): string | null {
  const base = createRecurringProposal({
    ...input,
    scheduleKind: 'daily',
    times: ['12:00'],
    weekdays: [],
  });
  const anchor = createRecurringProposal({
    ...input,
    scheduleKind: 'daily',
    startDate: input.anchorDate,
    endDate: '',
    times: [input.anchorTime],
    weekdays: [],
  });
  if (!base || !anchor || !isIntervalHours(input.hours)) return null;
  return createSetupLink(
    { ...base, scheduleKind: 'interval', intervalHours: Number(input.hours) },
    `${input.anchorDate}T${input.anchorTime}`,
  );
}
