import { parseSetupLink } from './setupLink';
import { isDailyTime } from './dailySchedule';

/** Accept only the one-time fields delivered by the assistant entry point. */
export function parseAssistantProposal(url: string) {
  const match = /^dingassistant:\/\/proposal(?:\?([^#]*))?$/.exec(url);
  if (!match) return null;
  const fields = match[1] ? match[1].split('&') : [];
  if (
    fields.some(field => !/^(name|date|time)=/.test(field)) ||
    new Set(fields.map(field => field.slice(0, field.indexOf('=')))).size !== fields.length
  ) return null;
  try {
    const values: Record<string, string> = {};
    fields.forEach(field => {
      const separator = field.indexOf('=');
      const key = field.slice(0, separator);
      let value = decodeURIComponent(field.slice(separator + 1).replace(/\+/g, ' '));
      if (key === 'time' && /^\d{2}:\d{2}:00$/.test(value)) value = value.slice(0, 5);
      values[key] = value;
    });
    const name = values.name?.trim() ?? '';
    const date = values.date ?? '';
    const time = isDailyTime(values.time ?? '') ? values.time : '';
    const proposal = parseSetupLink(
      `https://setup-links.example.com/setup?v=1&name=${encodeURIComponent(name || 'Reminder')}&date=${encodeURIComponent(date || '2099-12-31')}&time=${encodeURIComponent(time || '00:00')}`,
    );
    if (!proposal) return null;
    return {
      complete: !!name && !!date && !!time,
      input: { ...proposal, name, startDate: date || null, endDate: date || null, times: time ? [time] : [] },
    };
  } catch {
    return null;
  }
}
