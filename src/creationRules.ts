export const reminderTypes = ['reminder', 'medicine'] as const;
export const alertModes = ['notification', 'alarm'] as const;
export const scheduleFrequencies = ['once', 'daily', 'weekday', 'interval', 'monthly'] as const;

export type ReminderType = (typeof reminderTypes)[number];
export type AlertMode = (typeof alertModes)[number];

export function isReminderType(value: string): value is ReminderType {
  return reminderTypes.some(option => option === value);
}

export function isAlertMode(value: string): value is AlertMode {
  return alertModes.some(option => option === value);
}

export function hasReminderName(name: string): boolean {
  return !!name.trim();
}
