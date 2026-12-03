import { parseSetupLink } from './setupLink';

/** Accept only the one-time fields delivered by the assistant entry point. */
export function parseAssistantProposal(url: string) {
  const match = /^dingassistant:\/\/proposal\?([^#]*)$/.exec(url);
  if (!match) return null;
  const fields = match[1].split('&');
  if (
    fields.length !== 3 ||
    fields.some(field => !/^(name|date|time)=/.test(field)) ||
    new Set(fields.map(field => field.slice(0, field.indexOf('=')))).size !== 3
  ) return null;
  try {
    const normalised = fields.map(field => {
      const separator = field.indexOf('=');
      const key = field.slice(0, separator);
      let value = decodeURIComponent(field.slice(separator + 1).replace(/\+/g, ' '));
      if (key === 'time' && /^\d{2}:\d{2}:00$/.test(value)) value = value.slice(0, 5);
      return `${key}=${encodeURIComponent(value)}`;
    });
    return parseSetupLink(`https://setup-links.example.com/setup?v=1&${normalised.join('&')}`);
  } catch {
    return null;
  }
}
