#!/usr/bin/env node
const { McpServer } = require('@modelcontextprotocol/sdk/server/mcp.js');
const {
  StdioServerTransport,
} = require('@modelcontextprotocol/sdk/server/stdio.js');
const { z } = require('zod');

const server = new McpServer({ name: 'ding-setup-links', version: '1.0.0' });
server.registerTool(
  'create_one_time_setup_link',
  {
    description:
      'Create a one-time Ding Setup link for the recipient to review and explicitly save. Date and time are in the recipient’s local time zone.',
    inputSchema: z.strictObject({
      name: z.string().trim().min(1).describe('Reminder name'),
      date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .refine(value => {
          const [year, month, day] = value.split('-').map(Number);
          const date = new Date(Date.UTC(year, month - 1, day));
          return (
            date.getUTCFullYear() === year &&
            date.getUTCMonth() === month - 1 &&
            date.getUTCDate() === day
          );
        }, 'Date must be a valid calendar date in YYYY-MM-DD format')
        .describe('Recipient-local date in YYYY-MM-DD format'),
      time: z
        .string()
        .regex(
          /^([01]\d|2[0-3]):[0-5]\d$/,
          'Time must be in 24-hour HH:MM format',
        )
        .describe('Recipient-local time in 24-hour HH:MM format'),
    }),
  },
  async ({ name, date, time }) => {
    const query = new URLSearchParams({ v: '1', name, date, time });
    return {
      content: [
        {
          type: 'text',
          text: `https://ding-reminders.surge.sh/setup?${query}`,
        },
      ],
    };
  },
);
server.connect(new StdioServerTransport()).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
