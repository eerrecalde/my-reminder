export const reminderTypes = ['reminder', 'medicine'] as const;
export const alertModes = ['notification', 'alarm'] as const;

export function hasReminderName(name: string): boolean {
  return !!name.trim();
}
