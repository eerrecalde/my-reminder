import { isIntervalHours } from './creationRules';
import type { ReminderInput } from './reminderModel';
import { createSetupLink, parseSetupLink } from './setupLink';

export function createRecurringProposal(input: {
  name: string;
  instructions: string;
  mode: ReminderInput['mode'];
  scheduleKind: 'daily' | 'weekday' | 'monthly';
  monthlyDay?: number | null;
  shortMonthPolicy?: ReminderInput['shortMonthPolicy'];
  startDate: string;
  endDate: string;
  times: string[];
  weekdays: number[];
}): ReminderInput | null {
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
  name: string;
  instructions: string;
  mode: ReminderInput['mode'];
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
