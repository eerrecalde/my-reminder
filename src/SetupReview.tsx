import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { finalDailyOccurrence, nextDailyOccurrences } from './dailySchedule';
import {
  finalWeekdayOccurrence,
  nextWeekdayOccurrences,
} from './weekdaySchedule';
import {
  finalIntervalOccurrence,
  nextIntervalOccurrences,
} from './intervalSchedule';
import {
  finalMonthlyOccurrence,
  nextMonthlyOccurrences,
} from './monthlySchedule';
import type { DailyMedicineInput } from './MedicineSetup';
import type { ReminderType } from './reminderRepository';
import { translations } from './translations';

type Props = {
  language: 'en' | 'es';
  type: ReminderType;
  name: string;
  instructions: string;
  mode: 'notification' | 'alarm';
  scheduleKind: NonNullable<DailyMedicineInput['scheduleKind']> | 'once';
  times: string[];
  onceDate: string;
  onceTime: string;
  weekdays: number[];
  anchor: Date;
  intervalHours: string;
  monthlyDay: string;
  shortMonthPolicy: 'last' | 'skip';
  startDate: string;
  endDate: string | null;
  now?: Date;
};

export function SetupReview({
  language,
  type,
  name,
  instructions,
  mode,
  scheduleKind,
  times,
  onceDate,
  onceTime,
  weekdays,
  anchor,
  intervalHours,
  monthlyDay,
  shortMonthPolicy,
  startDate,
  endDate,
  now,
}: Props) {
  const t = translations[language].setup;
  const preview =
    scheduleKind === 'once'
      ? nextDailyOccurrences(
          [onceTime],
          now ?? new Date(),
          1,
          onceDate,
          onceDate,
        )
      : scheduleKind === 'weekday'
      ? nextWeekdayOccurrences(
          times,
          weekdays,
          now ?? new Date(),
          3,
          startDate,
          endDate,
        )
      : scheduleKind === 'interval'
      ? nextIntervalOccurrences(
          anchor,
          Number(intervalHours),
          new Date(
            Math.max(
              (now ?? new Date()).getTime(),
              new Date(`${startDate}T00:00:00`).getTime() - 1,
            ),
          ),
          3,
          endDate,
        )
      : scheduleKind === 'monthly'
      ? nextMonthlyOccurrences(
          times,
          monthlyDay === 'last' ? 'last' : Number(monthlyDay),
          shortMonthPolicy,
          now ?? new Date(),
          3,
          startDate,
          endDate,
        )
      : nextDailyOccurrences(times, now ?? new Date(), 3, startDate, endDate);
  const final =
    scheduleKind !== 'once' && endDate
      ? scheduleKind === 'weekday'
        ? finalWeekdayOccurrence(times, weekdays, endDate)
        : scheduleKind === 'interval'
        ? finalIntervalOccurrence(anchor, Number(intervalHours), endDate)
        : scheduleKind === 'monthly'
        ? finalMonthlyOccurrence(
            times,
            monthlyDay === 'last' ? 'last' : Number(monthlyDay),
            shortMonthPolicy,
            startDate,
            endDate,
          )
        : finalDailyOccurrence(times, endDate)
      : undefined;
  const field = (label: string, value: string) => (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );

  return (
    <>
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.heading}>
          {type === 'medicine' ? '💊 ' + t.medicine : '🕒 ' + t.reminder}
        </Text>
        {field(t.reviewName, name.trim())}
        {type === 'medicine' &&
          !!instructions.trim() &&
          field(t.reviewInstructions, instructions.trim())}
      </View>
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.heading}>
          🕒 {t.schedule}
        </Text>
        {field(t.reviewAlert, mode === 'alarm' ? t.alarm : t.notification)}
        {field(
          t.frequency,
          scheduleKind === 'once'
            ? `${t.once}: ${onceDate}, ${onceTime}`
            : scheduleKind === 'interval'
            ? t.reviewInterval.replace('{hours}', intervalHours)
            : `${t[scheduleKind]}: ${times.join(', ')}`,
        )}
        {scheduleKind !== 'once' && (
          <View style={styles.row}>
            {field(t.startDate, startDate)}
            {field(t.endDate, endDate ?? t.noEnd)}
          </View>
        )}
        {scheduleKind === 'weekday' &&
          field(
            t.reviewDays,
            weekdays.map(day => t.weekdays[day - 1]).join(', '),
          )}
        {scheduleKind === 'interval' &&
          field(
            t.first,
            anchor.toLocaleString(translations[language].locale, {
              dateStyle: 'medium',
              timeStyle: 'short',
            }),
          )}
        {scheduleKind === 'monthly' &&
          field(
            t.reviewMonthDay,
            (monthlyDay === 'last' ? t.lastDay : monthlyDay) +
              (monthlyDay !== 'last' && Number(monthlyDay) >= 29
                ? ` · ${shortMonthPolicy === 'last' ? t.useLast : t.skipMonth}`
                : ''),
          )}
      </View>
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.heading}>
          {scheduleKind === 'once' ? t.oncePreview : t.nextThree}
        </Text>
        {preview.map(date => (
          <Text key={date.toISOString()} style={styles.occurrence}>
            {date.toLocaleString(translations[language].locale, {
              dateStyle: 'full',
              timeStyle: 'short',
            })}
          </Text>
        ))}
        {preview.length === 0 && (
          <Text style={styles.occurrence}>{t.none}</Text>
        )}
        {preview.length > 0 && final && (
          <>
            <Text accessibilityRole="header" style={styles.subheading}>
              {t.final}
            </Text>
            <Text style={styles.occurrence}>
              {final.toLocaleString(translations[language].locale, {
                dateStyle: 'full',
                timeStyle: 'short',
              })}
            </Text>
          </>
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderColor: '#e1e5dc',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  heading: {
    color: '#162524',
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 16,
  },
  field: { flex: 1, marginBottom: 12 },
  fieldLabel: { color: '#59685f', fontSize: 14, marginBottom: 4 },
  value: { color: '#162524', fontSize: 18, fontWeight: '600' },
  row: { flexDirection: 'row', gap: 12 },
  occurrence: { color: '#162524', fontSize: 17, marginBottom: 12 },
  subheading: {
    color: '#162524',
    fontSize: 17,
    fontWeight: '700',
    marginVertical: 8,
  },
});
