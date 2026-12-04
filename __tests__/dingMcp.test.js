const { execFileSync } = require('node:child_process');
const { parseSetupLink } = require('../src/setupLink');

function callTool(input, tz = 'Europe/London') {
  return JSON.parse(
    execFileSync(
      process.execPath,
      ['__tests__/helpers/dingMcpClient.cjs', JSON.stringify(input)],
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
