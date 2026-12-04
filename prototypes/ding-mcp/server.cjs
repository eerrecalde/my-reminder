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
function anchorExistsInTimeZone(anchor, timeZone) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const parts = value =>
    Object.fromEntries(
      formatter
        .formatToParts(value)
        .filter(part => part.type !== 'literal')
        .map(part => [part.type, Number(part.value)]),
    );
  const [year, month, day, hour, minute] = anchor.split(/[-T:]/).map(Number);
  const local = Date.UTC(year, month - 1, day, hour, minute);
  // Sample offsets around the anchor, then check each possible instant by round trip.
  for (let hours = -48; hours <= 48; hours += 6) {
    const sample = local + hours * 3600000;
    const p = parts(sample);
    const offset =
      Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - sample;
    const candidate = parts(local - offset);
    if (
      candidate.year === year &&
      candidate.month === month &&
      candidate.day === day &&
      candidate.hour === hour &&
      candidate.minute === minute
    )
      return true;
  }
  return false;
}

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
  timeZone: z
    .string()
    .refine(value => {
      try {
        new Intl.DateTimeFormat('en', { timeZone: value });
        return true;
      } catch {
        return false;
      }
    }, 'Use a valid IANA time zone')
    .describe(
      'Recipient’s IANA time zone, required for a fixed anchor; ask the recipient if unknown',
    )
    .optional(),
  anchor: z
    .string()
    .refine(value => {
      const parts = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/.exec(value);
      return (
        value === 'now' ||
        (!!parts &&
          calendarDate.safeParse(parts[1]).success &&
          clockTime.safeParse(parts[2]).success)
      );
    }, 'Anchor must be now or a valid recipient-local date and time in YYYY-MM-DDTHH:MM format')
    .describe(
      'Recipient-local anchor in YYYY-MM-DDTHH:MM format, or now to resolve when Ding opens the link',
    ),
};

server.registerTool(
  'create_interval_setup_link',
  {
    description:
      'Create an interval Ding Setup link for review and explicit save. Dates and anchor are recipient-local. An anchor of now requires a Ding version that supports it.',
    inputSchema: z
      .strictObject(intervalFields)
      .refine(value => !value.endDate || value.endDate >= value.startDate, {
        message: 'End date must be on or after start date',
        path: ['endDate'],
      })
      .refine(value => value.anchor === 'now' || !!value.timeZone, {
        message: 'Recipient time zone is required for a fixed anchor',
        path: ['timeZone'],
      })
      .refine(
        value => {
          if (value.anchor === 'now' || !value.timeZone) return true;
          try {
            return anchorExistsInTimeZone(value.anchor, value.timeZone);
          } catch {
            return false;
          }
        },
        {
          message:
            'Anchor does not exist in the recipient time zone; choose another local time',
          path: ['anchor'],
        },
      ),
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
        ...(anchor === 'now'
          ? [
              {
                type: 'text',
                text: 'Opening this link requires a Ding version that supports now anchors.',
              },
            ]
          : []),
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
