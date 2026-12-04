const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const {
  StdioClientTransport,
} = require('@modelcontextprotocol/sdk/client/stdio.js');
const path = require('node:path');

async function main() {
  const client = new Client({ name: 'ding-test-client', version: '1.0.0' });
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      env: { ...process.env },
      args: [path.resolve(__dirname, '../../prototypes/ding-mcp/server.cjs')],
    }),
  );
  try {
    const tools = await client.listTools();
    const result = await client.callTool({
      name: process.argv[3] || 'create_one_time_setup_link',
      arguments: JSON.parse(process.argv[2]),
    });
    process.stdout.write(JSON.stringify({ tools, result }));
  } finally {
    await client.close();
  }
}
main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
