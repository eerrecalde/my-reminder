import { createRecurringProposal } from '../src/recurringCreation';
import { createSetupLink, parseSetupLink } from '../src/setupLink';

test('a weekday Medicine proposal retains its recipient-local schedule in a Setup link', () => {
  const proposal = createRecurringProposal({ type: 'medicine', name: ' Café ', instructions: ' With food ', mode: 'alarm', scheduleKind: 'weekday', startDate: '2020-02-29', endDate: '2020-03-02', times: ['08:00', '18:30'], weekdays: [1, 7] });
  expect(proposal && parseSetupLink(createSetupLink(proposal))).toMatchObject({ type: 'medicine', name: 'Café', instructions: 'With food', mode: 'alarm', scheduleKind: 'weekday', startDate: '2020-02-29', endDate: '2020-03-02', times: ['08:00', '18:30'], weekdays: [1, 7] });
});

test('daily and weekday proposals reject invalid boundaries and accept an inclusive end date', () => {
  const input = { type: 'reminder' as const, name: 'Walk', instructions: 'ignored', mode: 'notification' as const, scheduleKind: 'daily' as const, startDate: '2024-02-29', endDate: '2024-02-29', times: ['09:00', '21:00'], weekdays: [] };
  expect(createRecurringProposal(input)).toMatchObject({ instructions: '', startDate: '2024-02-29', endDate: '2024-02-29', times: ['09:00', '21:00'] });
  expect(createRecurringProposal({ ...input, endDate: '' })).not.toBeNull();
  expect(createRecurringProposal({ ...input, startDate: '2023-02-29' })).toBeNull();
  expect(createRecurringProposal({ ...input, endDate: '2024-02-28' })).toBeNull();
  expect(createRecurringProposal({ ...input, times: ['09:00', '09:00'] })).toBeNull();
  expect(createRecurringProposal({ ...input, times: ['24:00'] })).toBeNull();
  expect(createRecurringProposal({ ...input, scheduleKind: 'weekday', weekdays: [] })).toBeNull();
});
