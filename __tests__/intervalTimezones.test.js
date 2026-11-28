const { execFileSync } = require('child_process');

const loadTypescript = `
  const ts = require('typescript');
  const fs = require('fs');
  require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, filename);
`;
function inZone(zone, code, args = []) {
  return execFileSync(
    process.execPath,
    ['-e', loadTypescript + code, ...args],
    {
      cwd: process.cwd(),
      env: { ...process.env, TZ: zone },
      encoding: 'utf8',
    },
  ).trim();
}

test('a link created in Los Angeles is interpreted in New York local time across DST', () => {
  const link = inZone(
    'America/Los_Angeles',
    `
    const { createIntervalProposalLink } = require('./src/recurringCreation.ts');
    process.stdout.write(createIntervalProposalLink({ type: 'medicine', name: 'Medicine', instructions: '', mode: 'alarm', startDate: '2024-03-09', endDate: '2024-03-12', hours: '8', anchorDate: '2024-03-09', anchorTime: '09:00' }));
  `,
  );
  const result = JSON.parse(
    inZone(
      'America/New_York',
      `
    const { parseSetupLink } = require('./src/setupLink.ts');
    const { nextIntervalOccurrences } = require('./src/intervalSchedule.ts');
    const proposal = parseSetupLink(process.argv[1]);
    const anchor = new Date(proposal.intervalAnchor);
    const times = nextIntervalOccurrences(anchor, proposal.intervalHours, new Date(anchor.getTime() - 1), 5);
    process.stdout.write(JSON.stringify({ local: [anchor.getFullYear(), anchor.getMonth() + 1, anchor.getDate(), anchor.getHours()], hours: proposal.intervalHours, offsets: times.map(t => t.getTime() - anchor.getTime()), clocks: times.map(t => t.getHours()) }));
  `,
      [link],
    ),
  );
  expect(result).toEqual({
    local: [2024, 3, 9, 9],
    hours: 8,
    offsets: [0, 28800000, 57600000, 86400000, 115200000],
    clocks: [9, 17, 1, 10, 18],
  });
});
