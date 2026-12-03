import { createOneTimeProposal } from '../src/oneTimeCreation';
import { createSetupLink, parseSetupLink } from '../src/setupLink';

test('a one-time Reminder proposal survives the Setup link contract even for a past local date', () => {
  const proposal = createOneTimeProposal({ type: 'reminder', name: '  Café & tea  ', instructions: '  With food  ', date: '2020-02-29', time: '08:30', mode: 'alarm' });
  expect(proposal && parseSetupLink(createSetupLink(proposal))).toMatchObject({ type: 'reminder', name: 'Café & tea', instructions: 'With food', startDate: '2020-02-29', times: ['08:30'], mode: 'alarm' });
});

test('rejects invalid names, dates and times without rejecting past dates', () => {
  const valid = { type: 'reminder' as const, name: 'Walk', instructions: 'ignored', date: '2020-02-29', time: '10:00', mode: 'notification' as const };
  expect(createOneTimeProposal(valid)).toMatchObject({ instructions: 'ignored', startDate: '2020-02-29' });
  expect(createOneTimeProposal({ ...valid, name: '  ' })).toBeNull();
  expect(createOneTimeProposal({ ...valid, date: '2021-02-29' })).toBeNull();
  expect(createOneTimeProposal({ ...valid, time: '24:00' })).toBeNull();
});
