import {
  createIntervalProposalLink,
  createRecurringProposal,
} from '../src/recurringCreation';
import { createSetupLink, parseSetupLink } from '../src/setupLink';
import { nextIntervalOccurrences } from '../src/intervalSchedule';

test('a weekday Medicine proposal retains its recipient-local schedule in a Setup link', () => {
  const proposal = createRecurringProposal({
    type: 'medicine',
    name: ' Café ',
    instructions: ' With food ',
    mode: 'alarm',
    scheduleKind: 'weekday',
    startDate: '2020-02-29',
    endDate: '2020-03-02',
    times: ['08:00', '18:30'],
    weekdays: [1, 7],
  });
  expect(proposal && parseSetupLink(createSetupLink(proposal))).toMatchObject({
    type: 'medicine',
    name: 'Café',
    instructions: 'With food',
    mode: 'alarm',
    scheduleKind: 'weekday',
    startDate: '2020-02-29',
    endDate: '2020-03-02',
    times: ['08:00', '18:30'],
    weekdays: [1, 7],
  });
});

test('daily and weekday proposals reject invalid boundaries and accept an inclusive end date', () => {
  const input = {
    type: 'reminder' as const,
    name: 'Walk',
    instructions: 'ignored',
    mode: 'notification' as const,
    scheduleKind: 'daily' as const,
    startDate: '2024-02-29',
    endDate: '2024-02-29',
    times: ['09:00', '21:00'],
    weekdays: [],
  };
  expect(createRecurringProposal(input)).toMatchObject({
    instructions: '',
    startDate: '2024-02-29',
    endDate: '2024-02-29',
    times: ['09:00', '21:00'],
  });
  expect(createRecurringProposal({ ...input, endDate: '' })).not.toBeNull();
  expect(
    createRecurringProposal({ ...input, startDate: '2023-02-29' }),
  ).toBeNull();
  expect(
    createRecurringProposal({ ...input, endDate: '2024-02-28' }),
  ).toBeNull();
  expect(
    createRecurringProposal({ ...input, times: ['09:00', '09:00'] }),
  ).toBeNull();
  expect(createRecurringProposal({ ...input, times: ['24:00'] })).toBeNull();
  expect(
    createRecurringProposal({
      ...input,
      scheduleKind: 'weekday',
      weekdays: [],
    }),
  ).toBeNull();
});

test('interval proposals preserve local anchor text and validate bounds', () => {
  const input = {
    type: 'medicine' as const,
    name: ' Café ',
    instructions: ' With food ',
    mode: 'alarm' as const,
    startDate: '2024-02-29',
    endDate: '2024-02-29',
    hours: '8',
    anchorDate: '2024-03-10',
    anchorTime: '02:30',
  };
  const link = createIntervalProposalLink(input)!;
  expect(new URL(link).searchParams.get('anchor')).toBe('2024-03-10T02:30');
  expect(
    parseSetupLink(link.replace('2024-03-10T02%3A30', '2024-03-11T02%3A30')),
  ).toMatchObject({ intervalHours: 8, endDate: '2024-02-29', name: 'Café' });
  for (const hours of ['0', '1.5', '2147483648', ''])
    expect(createIntervalProposalLink({ ...input, hours })).toBeNull();
  expect(
    createIntervalProposalLink({ ...input, anchorDate: '2023-02-29' }),
  ).toBeNull();
  expect(
    createIntervalProposalLink({ ...input, endDate: '2024-02-28' }),
  ).toBeNull();
  expect(createIntervalProposalLink({ ...input, endDate: '' })).not.toBeNull();
});

test('a generated interval link retains its anchor in the recipient time zone', () => {
  const link = createIntervalProposalLink({
    type: 'reminder',
    name: 'Water',
    instructions: '',
    mode: 'notification',
    startDate: '2024-03-09',
    endDate: '2024-03-12',
    hours: '8',
    anchorDate: '2024-03-09',
    anchorTime: '09:00',
  })!;
  const recipient = parseSetupLink(link)!;
  expect(recipient.intervalAnchor).toBe(new Date(2024, 2, 9, 9).getTime());
  expect(recipient.intervalHours).toBe(8);
  const occurrences = nextIntervalOccurrences(
    new Date(recipient.intervalAnchor!),
    recipient.intervalHours!,
    new Date(recipient.intervalAnchor! - 1),
    5,
  );
  expect(
    occurrences.map(value => value.getTime() - recipient.intervalAnchor!),
  ).toEqual([0, 28800000, 57600000, 86400000, 115200000]);
  expect(new URL(link).searchParams.get('anchor')).toBe('2024-03-09T09:00');
});
