import type { AlertMode, ReminderType } from './creationRules';

export type DailyMedicineInput = {
  type: ReminderType;
  scheduleKind?: 'daily' | 'weekday' | 'interval' | 'monthly';
  weekdays?: number[];
  intervalHours?: number | null;
  intervalAnchor?: number | null;
  monthlyDay?: number | null;
  shortMonthPolicy?: 'last' | 'skip';
  mode: AlertMode;
  notificationSound?: string | null;
  alarmSound?: string | null;
  name: string;
  instructions: string;
  times: string[];
  startDate?: string | null;
  endDate?: string | null;
};
