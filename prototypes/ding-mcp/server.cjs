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
const calendarDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format')
  .refine(value => {
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(0);
    date.setUTCFullYear(year, month - 1, day);
    return (
      year >= 1000 &&
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }, 'Date must be a valid calendar date');
const clockTime = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use 24-hour HH:MM format');
const recurringFields = {
  name: z.string().trim().min(1).describe('Reminder name'),
  startDate: calendarDate.describe(
    'Recipient-local start date in YYYY-MM-DD format',
  ),
  times: z
    .array(clockTime)
    .min(1)
    .refine(
      values => new Set(values).size === values.length,
      'Times must be unique',
    )
    .describe('Recipient-local times in 24-hour HH:MM format'),
  endDate: calendarDate
    .optional()
    .describe('Optional recipient-local end date in YYYY-MM-DD format'),
};

server.registerTool(
  'create_daily_setup_link',
  {
    description:
      'Create a daily Ding Setup link for the recipient to review and explicitly save. Dates and times are recipient-local.',
    inputSchema: z
      .strictObject(recurringFields)
      .refine(value => !value.endDate || value.endDate >= value.startDate, {
        message: 'End date must be on or after start date',
        path: ['endDate'],
      }),
  },
  async ({ name, startDate, times, endDate }) => {
    const query = new URLSearchParams({
      v: '1',
      name,
      schedule: 'daily',
      start: startDate,
      times: times.join(','),
    });
    if (endDate) query.set('end', endDate);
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
server.registerTool(
  'create_weekday_setup_link',
  {
    description:
      'Create a selected-weekday Ding Setup link for the recipient to review and explicitly save. Dates and times are recipient-local.',
    inputSchema: z
      .strictObject({
        ...recurringFields,
        weekdays: z
          .array(z.number().int().min(1).max(7))
          .min(1)
          .refine(
            values => new Set(values).size === values.length,
            'Weekdays must be unique',
          )
          .describe('ISO weekdays: Monday is 1 and Sunday is 7'),
      })
      .refine(value => !value.endDate || value.endDate >= value.startDate, {
        message: 'End date must be on or after start date',
        path: ['endDate'],
      }),
  },
  async ({ name, startDate, times, endDate, weekdays }) => {
    const query = new URLSearchParams({
      v: '1',
      name,
      schedule: 'weekday',
      start: startDate,
      times: times.join(','),
      weekdays: weekdays.join(','),
    });
    if (endDate) query.set('end', endDate);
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
const intervalFields = {
  name: recurringFields.name,
  startDate: recurringFields.startDate,
  endDate: recurringFields.endDate,
  hours: z
    .number()
    .int()
    .min(1)
    .max(2147483647)
    .describe('Whole interval in hours'),
  anchor: z
    .string()
    .refine(value => {
      const parts = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/.exec(value);
      return (
        !!parts &&
        calendarDate.safeParse(parts[1]).success &&
        clockTime.safeParse(parts[2]).success
      );
    }, 'Anchor must be a valid recipient-local date and time in YYYY-MM-DDTHH:MM format')
    .describe('Recipient-local anchor in YYYY-MM-DDTHH:MM format'),
};

server.registerTool(
  'create_interval_setup_link',
  {
    description:
      'Create an interval Ding Setup link for review and explicit save. Dates and anchor are recipient-local.',
    inputSchema: z
      .strictObject(intervalFields)
      .refine(value => !value.endDate || value.endDate >= value.startDate, {
        message: 'End date must be on or after start date',
        path: ['endDate'],
      }),
  },
  async ({ name, startDate, endDate, hours, anchor }) => {
    const query = new URLSearchParams({
      v: '1',
      name,
      schedule: 'interval',
      start: startDate,
      hours: String(hours),
      anchor,
    });
    if (endDate) query.set('end', endDate);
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
server.registerTool(
  'create_monthly_setup_link',
  {
    description:
      'Create a monthly Ding Setup link for review and explicit save. Dates and times are recipient-local.',
    inputSchema: z
      .strictObject({
        ...recurringFields,
        day: z
          .union([z.number().int().min(1).max(31), z.literal('last')])
          .describe('Day of month 1–31 or last'),
        shortMonth: z
          .enum(['last', 'skip'])
          .describe('Use the last day or skip short months'),
      })
      .refine(value => !value.endDate || value.endDate >= value.startDate, {
        message: 'End date must be on or after start date',
        path: ['endDate'],
      }),
  },
  async ({ name, startDate, endDate, times, day, shortMonth }) => {
    const query = new URLSearchParams({
      v: '1',
      name,
      schedule: 'monthly',
      start: startDate,
      times: times.join(','),
      day: String(day),
      shortMonth,
    });
    if (endDate) query.set('end', endDate);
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
