const { execFileSync } = require('node:child_process');
const { parseSetupLink } = require('../src/setupLink');

function callTool(
  input,
  tz = 'Europe/London',
  tool = 'create_one_time_setup_link',
) {
  return JSON.parse(
    execFileSync(
      process.execPath,
      ['__tests__/helpers/dingMcpClient.cjs', JSON.stringify(input), tool],
      { encoding: 'utf8', env: { ...process.env, TZ: tz } },
    ),
  );
}

test('an MCP client receives a one-time Setup link that Ding can parse', () => {
  const { tools, result } = callTool({
    name: 'Café & tea 💧',
    date: '2099-06-30',
    time: '09:15',
  });
  expect(tools.tools.map(tool => tool.name)).toContain(
    'create_one_time_setup_link',
  );
  expect(result.isError).not.toBe(true);
  expect(parseSetupLink(result.content[0].text)).toMatchObject({
    name: 'Café & tea 💧',
    startDate: '2099-06-30',
    endDate: '2099-06-30',
    times: ['09:15'],
    mode: 'notification',
  });
});

test.each([
  [{ date: '2099-06-30', time: '09:15' }, 'name'],
  [{ name: 'Example', time: '09:15' }, 'date'],
  [{ name: 'Example', date: '2099-06-30' }, 'time'],
  [{ name: '   ', date: '2099-06-30', time: '09:15' }, 'name'],
  [{ name: 'Example', date: '2099-02-29', time: '09:15' }, 'date'],
  [{ name: 'Example', date: '2099-06-30', time: '24:00' }, 'time'],
])(
  'invalid or missing input is reported by the MCP tool: %p',
  (input, field) => {
    const { result } = callTool(input);
    expect(result.isError).toBe(true);
    expect(JSON.stringify(result.content)).toContain(field);
  },
);

test('the MCP tool rejects unsupported schedule fields', () => {
  const { result } = callTool({
    name: 'Example',
    date: '2099-06-30',
    time: '09:15',
    schedule: 'daily',
  });
  expect(result.isError).toBe(true);
});

test('recipient-local dates do not depend on the server time zone', () => {
  const { result } = callTool(
    { name: 'Example', date: '2011-12-30', time: '09:15' },
    'Pacific/Apia',
  );
  expect(result.isError).not.toBe(true);
  expect(parseSetupLink(result.content[0].text)).toMatchObject({
    startDate: '2011-12-30',
  });
});

test('an MCP client receives a daily Setup link that Ding can parse', () => {
  const { result } = callTool(
    {
      name: 'Tea & café',
      startDate: '2099-06-01',
      times: ['09:15', '20:30'],
      endDate: '2099-06-30',
    },
    'Pacific/Apia',
    'create_daily_setup_link',
  );
  expect(result.isError).not.toBe(true);
  expect(parseSetupLink(result.content[0].text)).toMatchObject({
    name: 'Tea & café',
    scheduleKind: 'daily',
    startDate: '2099-06-01',
    endDate: '2099-06-30',
    times: ['09:15', '20:30'],
    mode: 'notification',
  });
});

test('an MCP client receives a selected-weekday Setup link that Ding can parse', () => {
  const { result } = callTool(
    {
      name: 'Routine',
      startDate: '2099-06-01',
      times: ['08:00'],
      weekdays: [1, 3, 7],
    },
    'Europe/London',
    'create_weekday_setup_link',
  );
  expect(result.isError).not.toBe(true);
  expect(parseSetupLink(result.content[0].text)).toMatchObject({
    name: 'Routine',
    scheduleKind: 'weekday',
    startDate: '2099-06-01',
    endDate: null,
    times: ['08:00'],
    weekdays: [1, 3, 7],
  });
});

test.each([
  ['create_daily_setup_link', { times: ['08:00'] }, 'name'],
  [
    'create_daily_setup_link',
    { name: 'Routine', times: ['08:00'] },
    'startDate',
  ],
  [
    'create_daily_setup_link',
    { name: 'Routine', startDate: '2099-06-01' },
    'times',
  ],
  [
    'create_daily_setup_link',
    { name: 'Routine', startDate: '2099-02-29', times: ['08:00'] },
    'startDate',
  ],
  [
    'create_daily_setup_link',
    { name: 'Routine', startDate: '2099-06-01', times: [] },
    'times',
  ],
  [
    'create_daily_setup_link',
    { name: 'Routine', startDate: '2099-06-01', times: ['24:00'] },
    'times',
  ],
  [
    'create_daily_setup_link',
    { name: 'Routine', startDate: '2099-06-01', times: ['08:00', '08:00'] },
    'times',
  ],
  [
    'create_daily_setup_link',
    {
      name: 'Routine',
      startDate: '2099-06-01',
      times: ['08:00'],
      endDate: '2099-05-31',
    },
    'endDate',
  ],
  [
    'create_daily_setup_link',
    {
      name: 'Routine',
      startDate: '2099-06-01',
      times: ['08:00'],
      weekdays: [1],
    },
    'weekdays',
  ],
  [
    'create_weekday_setup_link',
    { name: 'Routine', startDate: '2099-06-01', times: ['08:00'] },
    'weekdays',
  ],
  [
    'create_weekday_setup_link',
    {
      name: 'Routine',
      startDate: '2099-06-01',
      times: ['08:00'],
      weekdays: [],
    },
    'weekdays',
  ],
  [
    'create_weekday_setup_link',
    {
      name: 'Routine',
      startDate: '2099-06-01',
      times: ['08:00'],
      weekdays: [0],
    },
    'weekdays',
  ],
  [
    'create_weekday_setup_link',
    {
      name: 'Routine',
      startDate: '2099-06-01',
      times: ['08:00'],
      weekdays: [1, 1],
    },
    'weekdays',
  ],
])('recurring tool %s reports invalid input %p', (tool, input, field) => {
  const { result } = callTool(input, 'Europe/London', tool);
  expect(result.isError).toBe(true);
  expect(JSON.stringify(result.content)).toContain(field);
});

test('an MCP client receives an interval Setup link that Ding can parse', () => {
  const { result } = callTool(
    {
      name: 'Water & tea',
      startDate: '2099-06-01',
      hours: 8,
      anchor: '2099-06-01T09:15',
      timeZone: 'Europe/London',
      endDate: '2099-06-30',
    },
    'Pacific/Apia',
    'create_interval_setup_link',
  );
  expect(result.isError).not.toBe(true);
  expect(parseSetupLink(result.content[0].text)).toMatchObject({
    name: 'Water & tea',
    scheduleKind: 'interval',
    startDate: '2099-06-01',
    endDate: '2099-06-30',
    intervalHours: 8,
    intervalAnchor: new Date('2099-06-01T09:15:00').getTime(),
  });
});

test('an MCP client receives a monthly Setup link that Ding can parse', () => {
  const { result } = callTool(
    {
      name: 'Monthly',
      startDate: '2099-01-01',
      times: ['09:00', '18:30'],
      day: 31,
      shortMonth: 'skip',
    },
    'Pacific/Apia',
    'create_monthly_setup_link',
  );
  expect(result.isError).not.toBe(true);
  expect(parseSetupLink(result.content[0].text)).toMatchObject({
    scheduleKind: 'monthly',
    startDate: '2099-01-01',
    endDate: null,
    times: ['09:00', '18:30'],
    monthlyDay: 31,
    shortMonthPolicy: 'skip',
  });
});

test.each([
  [
    'create_interval_setup_link',
    {
      name: 'Example',
      startDate: '2099-01-01',
      timeZone: 'Europe/London',
      anchor: '2099-01-01T09:00',
    },
    'hours',
  ],
  [
    'create_interval_setup_link',
    {
      name: 'Example',
      startDate: '2099-01-01',
      timeZone: 'Europe/London',
      hours: 0,
      anchor: '2099-01-01T09:00',
    },
    'hours',
  ],
  [
    'create_interval_setup_link',
    {
      name: 'Example',
      startDate: '2099-01-01',
      timeZone: 'Europe/London',
      hours: 2147483648,
      anchor: '2099-01-01T09:00',
    },
    'hours',
  ],
  [
    'create_interval_setup_link',
    {
      name: 'Example',
      startDate: '2099-01-01',
      timeZone: 'Europe/London',
      hours: 8,
    },
    'anchor',
  ],
  [
    'create_interval_setup_link',
    {
      name: 'Example',
      startDate: '2099-01-01',
      timeZone: 'Europe/London',
      hours: 8,
      anchor: '2099-02-29T09:00',
    },
    'anchor',
  ],
  [
    'create_interval_setup_link',
    {
      name: 'Example',
      startDate: '2099-01-01',
      timeZone: 'Europe/London',
      hours: 8,
      anchor: '2099-01-01T24:00',
    },
    'anchor',
  ],
  [
    'create_interval_setup_link',
    {
      name: 'Example',
      startDate: '2099-01-01',
      timeZone: 'Europe/London',
      hours: 8,
      anchor: '2099-01-01T09:00',
      times: ['09:00'],
    },
    'times',
  ],
  [
    'create_monthly_setup_link',
    {
      name: 'Example',
      startDate: '2099-01-01',
      times: ['09:00'],
      shortMonth: 'skip',
    },
    'day',
  ],
  [
    'create_monthly_setup_link',
    {
      name: 'Example',
      startDate: '2099-01-01',
      times: ['09:00'],
      day: 32,
      shortMonth: 'skip',
    },
    'day',
  ],
  [
    'create_monthly_setup_link',
    { name: 'Example', startDate: '2099-01-01', times: ['09:00'], day: 'last' },
    'shortMonth',
  ],
  [
    'create_monthly_setup_link',
    {
      name: 'Example',
      startDate: '2099-01-01',
      times: ['09:00'],
      day: 31,
      shortMonth: 'guess',
    },
    'shortMonth',
  ],
  [
    'create_monthly_setup_link',
    {
      name: 'Example',
      startDate: '2099-01-01',
      times: ['09:00'],
      day: 31,
      shortMonth: 'skip',
      endDate: '2098-12-31',
    },
    'endDate',
  ],
])(
  'interval and monthly tool %s rejects invalid input',
  (tool, input, field) => {
    const { result } = callTool(input, 'Europe/London', tool);
    expect(result.isError).toBe(true);
    expect(JSON.stringify(result.content)).toContain(field);
  },
);

test.each([
  [{}, 'timeZone'],
  [{ timeZone: 'Not/AZone' }, 'timeZone'],
  [{ timeZone: 'Europe/London', anchor: '2027-03-28T01:30' }, 'anchor'],
])(
  'interval tool rejects missing zone and nonexistent local anchors',
  (override, field) => {
    const { result } = callTool(
      {
        name: 'Example',
        startDate: '2027-03-01',
        hours: 8,
        anchor: '2027-03-28T01:30',
        ...override,
      },
      'Pacific/Apia',
      'create_interval_setup_link',
    );
    expect(result.isError).toBe(true);
    expect(JSON.stringify(result.content)).toContain(field);
  },
);

test('an interval anchor is validated in the recipient zone, not the server zone', () => {
  const { result } = callTool(
    {
      name: 'Example',
      startDate: '2027-03-01',
      hours: 8,
      anchor: '2027-03-28T01:30',
      timeZone: 'America/New_York',
    },
    'Pacific/Apia',
    'create_interval_setup_link',
  );
  expect(result.isError).not.toBe(true);
});

test('an MCP client can request an anchor resolved when Ding opens the link', () => {
  const { result } = callTool(
    { name: 'Example', startDate: '2027-03-28', hours: 8, anchor: 'now' },
    'Pacific/Apia',
    'create_interval_setup_link',
  );
  expect(result.isError).not.toBe(true);
  expect(new URL(result.content[0].text).searchParams.get('anchor')).toBe(
    'now',
  );
  expect(result.content[1].text).toContain('requires a Ding version');
  expect(parseSetupLink(result.content[0].text)).toMatchObject({
    scheduleKind: 'interval',
    intervalHours: 8,
  });
});
