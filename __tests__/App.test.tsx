import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {
  Alert,
  AppState,
  BackHandler,
  FlatList,
  NativeModules,
  Platform,
  StyleSheet,
  Text,
} from 'react-native';
import App, { PillAction } from '../App';

test('records and undoes a reminder outcome from Today', async () => {
  const repo = require('../src/reminderRepository');
  const setOutcome = jest.fn().mockResolvedValue({
    previous: null,
    revision: 1,
    previousCleared: false,
    changed: true,
  });
  const undoOutcome = jest.fn().mockResolvedValue(undefined);
  repo.reminderRepository = {
    state: jest.fn().mockResolvedValue({
      enabled: true,
      exactAlarms: true,
      notifications: true,
      language: 'en',
      medicines: [
        {
          id: 'r',
          type: 'reminder',
          name: 'Water',
          instructions: '',
          times: ['10:00'],
        },
      ],
      todayDoses: [{ medicineId: 'r', scheduledAt: 2000, outcome: null }],
      history: [],
      upcoming: [],
    }),
    setOutcome,
    undoOutcome,
  };
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });
  await ReactTestRenderer.act(async () => {
    await renderer.root
      .findAllByType(PillAction)
      .find(button => button.props.title === 'Done')!
      .props.onPress();
  });
  expect(setOutcome).toHaveBeenCalledWith('r', 2000, 'completed');
  await ReactTestRenderer.act(async () => {
    await renderer.root
      .findAllByType(PillAction)
      .find(button => button.props.title === 'Undo')!
      .props.onPress();
  });
  expect(undoOutcome).toHaveBeenCalledWith('r', 2000, null, 1, false);
  await ReactTestRenderer.act(() => renderer.unmount());
});

jest.mock('react-native-safe-area-context', () => {
  const mock = jest.requireActual('react-native-safe-area-context/jest/mock');
  return mock.default;
});

test('history is cleared only after confirmation', async () => {
  const repo = require('../src/reminderRepository');
  let cleared = false;
  const clearHistory = jest.fn().mockImplementation(async () => { cleared = true; });
  const historyPage = jest.fn().mockImplementation(async () => cleared ? [] : [{ medicineId: 'm', scheduledAt: 2000, outcome: 'skipped' }]);
  repo.reminderRepository = {
    state: jest.fn().mockResolvedValue({
      enabled: true,
      exactAlarms: true,
      notifications: true,
      language: 'en',
      medicines: [
        {
          id: 'm',
          type: 'medicine',
          name: 'Aspirin',
          instructions: '',
          times: ['09:00'],
        },
      ],
      todayDoses: [],
      upcoming: [],
      history: [{ medicineId: 'm', scheduledAt: 2000, outcome: 'skipped' }],
    }),
    clearHistory,
    historyPage,
  };
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });
  await ReactTestRenderer.act(async () => {
    renderer.root.findByProps({ testID: 'nav-history' }).props.onPress();
  });
  expect(
    renderer.root
      .findAllByType(Text)
      .some(text => JSON.stringify(text.props.children).includes('Skipped')),
  ).toBe(true);
  await ReactTestRenderer.act(() =>
    renderer.root
      .findAllByType(PillAction)
      .find(button => button.props.title === 'Clear history')!
      .props.onPress(),
  );
  expect(clearHistory).not.toHaveBeenCalled();
  const actions = alert.mock.calls[0][2]!;
  await ReactTestRenderer.act(async () => {
    await actions.find(action => action.text === 'Clear')!.onPress!();
  });
  expect(clearHistory).toHaveBeenCalledTimes(1);
  alert.mockRestore();
  await ReactTestRenderer.act(() => renderer.unmount());
});

test('loads older history without losing tied occurrences or retained details', async () => {
  const repo = require('../src/reminderRepository');
  const first = Array.from({ length: 50 }, (_, index) => ({
    medicineId: `m${index}`, scheduledAt: 2000, outcome: 'completed',
    name: `Reminder ${index}`, type: 'reminder',
  }));
  const older = { medicineId: 'old', scheduledAt: 2000, outcome: 'skipped', name: 'Old medicine', instructions: 'With food', type: 'medicine' };
  const historyPage = jest.fn().mockResolvedValueOnce(first).mockResolvedValueOnce([older]);
  repo.reminderRepository = {
    state: jest.fn().mockResolvedValue({ enabled: true, exactAlarms: true, notifications: true, language: 'en', medicines: [], todayDoses: [], upcoming: [] }),
    historyPage,
  };
  let view!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => { view = ReactTestRenderer.create(<App />); });
  await ReactTestRenderer.act(async () => { view.root.findByProps({ testID: 'nav-history' }).props.onPress(); });
  expect(historyPage).toHaveBeenCalledWith(null, null);
  await ReactTestRenderer.act(async () => { view.root.findByType(FlatList).props.onEndReached(); });
  expect(historyPage).toHaveBeenLastCalledWith(2000, 'm49');
  const data = view.root.findByType(FlatList).props.data;
  expect(data).toHaveLength(51);
  expect(data[50]).toEqual(older);
  await ReactTestRenderer.act(() => view.unmount());
});

test.each(['en', 'es'])('shows occurrence Details in history in %s', async language => {
  const repo = require('../src/reminderRepository');
  repo.reminderRepository = {
    state: jest.fn().mockResolvedValue({ enabled: true, exactAlarms: true, notifications: true, language, medicines: [{ id: 'r', type: 'reminder', name: 'Current', instructions: 'New details', times: ['09:00'] }], todayDoses: [], upcoming: [] }),
    historyPage: jest.fn().mockResolvedValue([{ medicineId: 'r', scheduledAt: 2000, outcome: 'completed', name: 'Original', instructions: 'Café\nSecond line', type: 'reminder' }, { medicineId: 'empty', scheduledAt: 1000, outcome: 'skipped', name: 'Empty', instructions: '', type: 'reminder' }]),
  };
  let view!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => { view = ReactTestRenderer.create(<App />); });
  await ReactTestRenderer.act(async () => { view.root.findByProps({ testID: 'nav-history' }).props.onPress(); });
  const texts = view.root.findAllByType(Text).map(node => JSON.stringify(node.props.children));
  expect(texts.some(value => value.includes('Café'))).toBe(true);
  expect(texts.some(value => value.includes('New details'))).toBe(false);
  expect(texts.some(value => value.includes('Empty'))).toBe(true);
  await ReactTestRenderer.act(() => view.unmount());
});

test('offers a retry instead of reporting empty history when loading fails', async () => {
  const repo = require('../src/reminderRepository');
  const historyPage = jest.fn().mockRejectedValueOnce(new Error('unavailable')).mockResolvedValueOnce([{ medicineId: 'm', scheduledAt: 2000, outcome: 'skipped', name: 'Water', type: 'reminder' }]);
  repo.reminderRepository = {
    state: jest.fn().mockResolvedValue({ enabled: true, exactAlarms: true, notifications: true, language: 'en', medicines: [], todayDoses: [], upcoming: [] }),
    historyPage,
  };
  let view!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => { view = ReactTestRenderer.create(<App />); });
  await ReactTestRenderer.act(async () => { view.root.findByProps({ testID: 'nav-history' }).props.onPress(); });
  expect(view.root.findAllByType(Text).some(text => text.props.children === 'No history yet.')).toBe(false);
  await ReactTestRenderer.act(async () => { await view.root.findAllByType(PillAction).find(button => button.props.title === 'Try again')!.props.onPress(); });
  expect(view.root.findByType(FlatList).props.data[0].name).toBe('Water');
  await ReactTestRenderer.act(() => view.unmount());
});

test('updates an edited history row locally and reloads after an external change', async () => {
  const repo = require('../src/reminderRepository');
  const base = { enabled: true, exactAlarms: true, notifications: true, language: 'en', medicines: [], todayDoses: [], upcoming: [] };
  const row = { medicineId: 'm', scheduledAt: 2000, outcome: 'completed', name: 'Water', type: 'reminder' };
  const historyPage = jest.fn().mockResolvedValueOnce([row]).mockResolvedValueOnce([{ ...row, outcome: 'missed' }]);
  repo.reminderRepository = {
    state: jest.fn().mockResolvedValueOnce({ ...base, historyRevision: 1 }).mockResolvedValueOnce({ ...base, historyRevision: 2 }).mockResolvedValue({ ...base, historyRevision: 3 }),
    historyPage,
    setOutcome: jest.fn().mockResolvedValue({ previous: 'completed', revision: 1, previousCleared: false, changed: true }),
  };
  // React's async act needs the real task scheduler while the refresh interval is faked.
  jest.useFakeTimers({ doNotFake: ['setImmediate'] });
  let view!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => { view = ReactTestRenderer.create(<App />); });
  await ReactTestRenderer.act(async () => { view.root.findByProps({ testID: 'nav-history' }).props.onPress(); });
  await ReactTestRenderer.act(async () => { view.root.findAllByType(PillAction).find(button => button.props.title === 'Change outcome')!.props.onPress(); });
  await ReactTestRenderer.act(async () => { await view.root.findAllByType(PillAction).find(button => button.props.title === 'Skip')!.props.onPress(); });
  expect(view.root.findByType(FlatList).props.data[0].outcome).toBe('skipped');
  expect(historyPage).toHaveBeenCalledTimes(1);
  await ReactTestRenderer.act(async () => { jest.advanceTimersByTime(30000); });
  expect(historyPage).toHaveBeenCalledTimes(2);
  expect(view.root.findByType(FlatList).props.data[0].outcome).toBe('missed');
  await ReactTestRenderer.act(() => view.unmount());
  jest.useRealTimers();
});

test('does not suppress an external change concurrent with a history edit', async () => {
  const repo = require('../src/reminderRepository');
  const base = { enabled: true, exactAlarms: true, notifications: true, language: 'en', medicines: [], todayDoses: [], upcoming: [] };
  const row = { medicineId: 'm', scheduledAt: 2000, outcome: 'completed', name: 'Water', type: 'reminder' };
  const historyPage = jest.fn().mockResolvedValueOnce([row]).mockResolvedValueOnce([{ ...row, outcome: 'missed' }]);
  repo.reminderRepository = {
    state: jest.fn().mockResolvedValueOnce({ ...base, historyRevision: 1 }).mockResolvedValue({ ...base, historyRevision: 3 }),
    historyPage,
    setOutcome: jest.fn().mockResolvedValue({ previous: 'completed', revision: 1, previousCleared: false, changed: true }),
  };
  let view!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => { view = ReactTestRenderer.create(<App />); });
  await ReactTestRenderer.act(async () => { view.root.findByProps({ testID: 'nav-history' }).props.onPress(); });
  await ReactTestRenderer.act(async () => { view.root.findAllByType(PillAction).find(button => button.props.title === 'Change outcome')!.props.onPress(); });
  await ReactTestRenderer.act(async () => { await view.root.findAllByType(PillAction).find(button => button.props.title === 'Skip')!.props.onPress(); });
  expect(historyPage).toHaveBeenCalledTimes(2);
  expect(view.root.findByType(FlatList).props.data[0].outcome).toBe('missed');
  await ReactTestRenderer.act(() => view.unmount());
});

test('undo during a pending history reset cannot be overwritten by a stale page', async () => {
  const repo = require('../src/reminderRepository');
  const base = { enabled: true, exactAlarms: true, notifications: true, language: 'en', medicines: [], todayDoses: [], upcoming: [] };
  const row = { medicineId: 'm', scheduledAt: 2000, outcome: 'completed', name: 'Water', type: 'reminder' };
  let finishStale!: (rows: unknown[]) => void;
  const stalePage = new Promise<unknown[]>(resolve => { finishStale = resolve; });
  const historyPage = jest.fn().mockResolvedValueOnce([row]).mockReturnValueOnce(stalePage).mockResolvedValueOnce([row]);
  repo.reminderRepository = {
    state: jest.fn().mockResolvedValueOnce({ ...base, historyRevision: 1 }).mockResolvedValueOnce({ ...base, historyRevision: 2 }).mockResolvedValueOnce({ ...base, historyRevision: 3 }).mockResolvedValue({ ...base, historyRevision: 4 }),
    historyPage,
    setOutcome: jest.fn().mockResolvedValue({ previous: 'completed', revision: 1, previousCleared: false, changed: true }),
    undoOutcome: jest.fn().mockResolvedValue(undefined),
  };
  jest.useFakeTimers({ doNotFake: ['setImmediate'] });
  let view!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => { view = ReactTestRenderer.create(<App />); });
  await ReactTestRenderer.act(async () => { view.root.findByProps({ testID: 'nav-history' }).props.onPress(); });
  await ReactTestRenderer.act(async () => { view.root.findAllByType(PillAction).find(button => button.props.title === 'Change outcome')!.props.onPress(); });
  await ReactTestRenderer.act(async () => { await view.root.findAllByType(PillAction).find(button => button.props.title === 'Skip')!.props.onPress(); });
  await ReactTestRenderer.act(async () => { jest.advanceTimersByTime(30000); });
  await ReactTestRenderer.act(async () => { await view.root.findAllByType(PillAction).find(button => button.props.title === 'Undo')!.props.onPress(); });
  await ReactTestRenderer.act(async () => { finishStale([{ ...row, outcome: 'skipped' }]); });
  expect(view.root.findByType(FlatList).props.data[0].outcome).toBe('completed');
  await ReactTestRenderer.act(() => view.unmount());
  jest.useRealTimers();
});

test('an older state response cannot replace a newer history revision', async () => {
  const repo = require('../src/reminderRepository');
  const base = { enabled: true, exactAlarms: true, notifications: true, language: 'en', medicines: [], todayDoses: [], upcoming: [] };
  const row = { medicineId: 'm', scheduledAt: 2000, outcome: 'completed', name: 'Water', type: 'reminder' };
  let finishOld!: (state: unknown) => void;
  const oldState = new Promise<unknown>(resolve => { finishOld = resolve; });
  const historyPage = jest.fn().mockResolvedValueOnce([row]).mockResolvedValueOnce([{ ...row, outcome: 'skipped' }]);
  repo.reminderRepository = {
    state: jest.fn().mockResolvedValueOnce({ ...base, historyRevision: 1 }).mockReturnValueOnce(oldState).mockResolvedValueOnce({ ...base, historyRevision: 3 }),
    historyPage,
  };
  jest.useFakeTimers({ doNotFake: ['setImmediate'] });
  let view!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => { view = ReactTestRenderer.create(<App />); });
  await ReactTestRenderer.act(async () => { view.root.findByProps({ testID: 'nav-history' }).props.onPress(); });
  await ReactTestRenderer.act(async () => { jest.advanceTimersByTime(30000); });
  await ReactTestRenderer.act(async () => { jest.advanceTimersByTime(30000); });
  await ReactTestRenderer.act(async () => { finishOld({ ...base, historyRevision: 2 }); });
  expect(historyPage).toHaveBeenCalledTimes(2);
  expect(view.root.findByType(FlatList).props.data[0].outcome).toBe('skipped');
  await ReactTestRenderer.act(() => view.unmount());
  jest.useRealTimers();
});

test('keeps an edited row when an older page finishes loading', async () => {
  const repo = require('../src/reminderRepository');
  const base = { enabled: true, exactAlarms: true, notifications: true, language: 'en', medicines: [], todayDoses: [], upcoming: [] };
  const rows = Array.from({ length: 50 }, (_, index) => ({ medicineId: `m${index}`, scheduledAt: 2000, outcome: 'completed', name: `Reminder ${index}`, type: 'reminder' }));
  let finishPage!: (rows: unknown[]) => void;
  const pendingPage = new Promise<unknown[]>(resolve => { finishPage = resolve; });
  const historyPage = jest.fn().mockResolvedValueOnce(rows).mockReturnValueOnce(pendingPage);
  repo.reminderRepository = {
    state: jest.fn().mockResolvedValueOnce({ ...base, historyRevision: 1 }).mockResolvedValue({ ...base, historyRevision: 2 }),
    historyPage,
    setOutcome: jest.fn().mockResolvedValue({ previous: 'completed', revision: 1, previousCleared: false, changed: true }),
  };
  let view!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => { view = ReactTestRenderer.create(<App />); });
  await ReactTestRenderer.act(async () => { view.root.findByProps({ testID: 'nav-history' }).props.onPress(); });
  await ReactTestRenderer.act(async () => { view.root.findByType(FlatList).props.onEndReached(); });
  await ReactTestRenderer.act(async () => { view.root.findAllByType(PillAction).find(button => button.props.title === 'Change outcome')!.props.onPress(); });
  await ReactTestRenderer.act(async () => { await view.root.findAllByType(PillAction).find(button => button.props.title === 'Skip')!.props.onPress(); });
  await ReactTestRenderer.act(async () => { finishPage([{ medicineId: 'old', scheduledAt: 1000, outcome: 'missed', name: 'Older', type: 'reminder' }]); });
  const data = view.root.findByType(FlatList).props.data;
  expect(data).toHaveLength(51);
  expect(data.find((item: { medicineId: string }) => item.medicineId === 'm0').outcome).toBe('skipped');
  expect(data[50].name).toBe('Older');
  await ReactTestRenderer.act(() => view.unmount());
});

test('shows reminders off and offers an enable action when access is missing', async () => {
  NativeModules.ReminderRepository = {
    state: jest.fn().mockResolvedValue({
      enabled: false,
      exactAlarms: false,
      notifications: false,
      language: 'en',
      medicines: [],
      todayDoses: [],
    }),
  };
  // The repository is bound when the app module is loaded, so use its exported object.
  const repository = require('../src/reminderRepository');
  repository.reminderRepository = NativeModules.ReminderRepository;
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });
  expect(
    renderer.root
      .findAllByType(Text)
      .some(text => text.props.children === 'Reminders off'),
  ).toBe(true);
  await ReactTestRenderer.act(() =>
    renderer.root
      .findAllByType(PillAction)
      .find(button => button.props.title === 'Review reminder access')!
      .props.onPress(),
  );
  expect(
    renderer.root
      .findAllByType(Text)
      .some(text => text.props.children === 'Reminder access'),
  ).toBe(true);
  await ReactTestRenderer.act(() => renderer.unmount());
});

test('shows a recovered dose as unconfirmed on Today', async () => {
  const repository = require('../src/reminderRepository');
  repository.reminderRepository = {
    state: jest.fn().mockResolvedValue({
      enabled: true,
      exactAlarms: true,
      notifications: true,
      language: 'en',
      medicines: [
        { id: 'a', name: 'Aspirin', instructions: '', times: ['09:00'] },
      ],
      todayDoses: [
        { medicineId: 'a', scheduledAt: new Date(2026, 5, 1, 9).getTime() },
      ],
    }),
  };
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });
  expect(
    renderer.root
      .findAllByType(Text)
      .some(text =>
        JSON.stringify(text.props.children).includes('Unconfirmed dose'),
      ),
  ).toBe(true);
  await ReactTestRenderer.act(() => renderer.unmount());
});

test.each([
  ['en', 'Medicine', 'Reminder', 'Unconfirmed dose', 'Unconfirmed reminder'],
  [
    'es',
    'Medicamento',
    'Recordatorio',
    'Dosis sin confirmar',
    'Recordatorio sin confirmar',
  ],
])(
  'shows type-appropriate wording on Today in %s',
  async (
    language,
    medicineLabel,
    reminderLabel,
    doseLabel,
    reminderDueLabel,
  ) => {
    const repository = require('../src/reminderRepository');
    repository.reminderRepository = {
      state: jest.fn().mockResolvedValue({
        enabled: true,
        exactAlarms: true,
        notifications: true,
        language,
        medicines: [
          {
            id: 'm',
            type: 'medicine',
            name: 'Aspirin',
            instructions: 'One tablet',
            times: ['09:00'],
          },
          {
            id: 'r',
            type: 'reminder',
            name: 'Water',
            instructions: '',
            times: ['10:00'],
          },
        ],
        todayDoses: [
          { medicineId: 'm', scheduledAt: 1000 },
          { medicineId: 'r', scheduledAt: 2000 },
        ],
      }),
    };
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App />);
    });
    const labels = renderer.root
      .findAllByType(Text)
      .map(text => JSON.stringify(text.props.children));
    for (const label of [
      medicineLabel,
      reminderLabel,
      doseLabel,
      reminderDueLabel,
      'One tablet',
    ]) {
      expect(labels.some(text => text.includes(label))).toBe(true);
    }
    await ReactTestRenderer.act(() => renderer.unmount());
  },
);

test.each([
  ['en', 'Snooze', 'minutes'],
  ['es', 'Posponer', 'minutos'],
])(
  'offers one accessible ten-minute snooze in %s',
  async (language, snoozeText, minutesText) => {
    const repository = require('../src/reminderRepository');
    const snooze = jest.fn().mockResolvedValue(undefined);
    repository.reminderRepository = {
      snooze,
      state: jest.fn().mockResolvedValue({
        enabled: true,
        language,
        medicines: [
          {
            id: 'r',
            type: 'reminder',
            name: 'Water',
            instructions: '',
            times: ['23:59'],
          },
        ],
        todayDoses: [{ medicineId: 'r', scheduledAt: 2000, outstanding: true }],
        upcoming: [],
        history: [],
      }),
    };
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App />);
    });
    const buttons = renderer.root.findAllByType(PillAction);
    const snoozeButtons = buttons.filter(item =>
      item.props.title.startsWith(snoozeText),
    );
    expect(snoozeButtons).toHaveLength(1);
    const button = snoozeButtons[0];
    expect(button.props.title).toBe(`${snoozeText} 10 ${minutesText}`);
    expect(button.props.accessibilityLabel).toContain('Water');
    await ReactTestRenderer.act(async () => {
      await button.props.onPress();
    });
    expect(snooze).toHaveBeenCalledWith('r', 2000, 10);
    await ReactTestRenderer.act(() => renderer.unmount());
  },
);

test.each([
  ['en', 'Pause', 'Resume', 'Edit'],
  ['es', 'Pausar', 'Reanudar', 'Editar'],
])('manages reminders in %s', async (language, pause, resume, edit) => {
  const repo = require('../src/reminderRepository');
  const item = {
    id: 'm',
    type: 'medicine',
    name: 'Aspirin',
    instructions: 'With food',
    times: ['09:00'],
    mode: 'alarm',
    status: 'active',
  };
  const state = {
    enabled: true,
    exactAlarms: true,
    notifications: true,
    language,
    medicines: [item],
    todayDoses: [],
    history: [],
    upcoming: [],
  };
  const setStatus = jest.fn(async (_id, status) => {
    item.status = status;
  });
  repo.reminderRepository = {
    state: jest.fn(async () => ({ ...state, medicines: [{ ...item }] })),
    setStatus,
  };
  let view!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    view = ReactTestRenderer.create(<App />);
  });
  const press = async (title: string) =>
    ReactTestRenderer.act(async () => {
      await view.root
        .findByProps({ accessibilityLabel: title })
        .props.onPress();
    });
  await ReactTestRenderer.act(() => {
    view.root.findByProps({ testID: 'nav-reminders' }).props.onPress();
  });
  await press(pause);
  expect(setStatus).toHaveBeenCalledWith('m', 'paused');
  await press(resume);
  expect(setStatus).toHaveBeenCalledWith('m', 'active');
  await press(edit);
  expect(view.root.findAllByType(require('react-native').TextInput)[0].props.value).toBe(item.name);
  await ReactTestRenderer.act(() => view.unmount());
});

test('shows and corrects a deleted reminder occurrence using its saved details', async () => {
  const repo = require('../src/reminderRepository');
  const setOutcome = jest
    .fn()
    .mockResolvedValue({ previous: 'completed', revision: 2, changed: true });
  repo.reminderRepository = {
    state: jest.fn().mockResolvedValue({
      enabled: true,
      language: 'en',
      medicines: [],
      todayDoses: [
        {
          medicineId: 'm',
          scheduledAt: 2000,
          name: 'Aspirin',
          type: 'medicine',
          instructions: 'With food',
          outcome: 'completed',
        },
      ],
      history: [],
      upcoming: [],
    }),
    setOutcome,
  };
  let view!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    view = ReactTestRenderer.create(<App />);
  });
  await ReactTestRenderer.act(() => {
    view.root.findByProps({ accessibilityLabel: 'Taken (1)' }).props.onPress();
  });
  expect(
    view.root
      .findAllByType(Text)
      .some(t => JSON.stringify(t.props.children).includes('Aspirin')),
  ).toBe(true);
  await ReactTestRenderer.act(() => {
    view.root
      .findAllByType(PillAction)
      .find(b => b.props.title === 'Change outcome')!
      .props.onPress();
  });
  await ReactTestRenderer.act(async () => {
    await view.root
      .findAllByType(PillAction)
      .find(b => b.props.title === 'Skip')!
      .props.onPress();
  });
  expect(setOutcome).toHaveBeenCalledWith('m', 2000, 'skipped');
  await ReactTestRenderer.act(() => view.unmount());
});

test.each([
  ['en', ['Today', 'Reminders', 'History']],
  ['es', ['Hoy', 'Recordatorios', 'Historial']],
])('navigation has clear accessible names in %s', async (language, labels) => {
  const repository = require('../src/reminderRepository');
  repository.reminderRepository = {
    state: jest.fn().mockResolvedValue({
      enabled: true,
      language,
      medicines: [],
      todayDoses: [],
      history: [],
      upcoming: [],
    }),
  };
  let view!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    view = ReactTestRenderer.create(<App />);
  });
  for (const [index, tab] of ['today', 'reminders', 'history'].entries()) {
    expect(
      view.root.findByProps({ testID: `nav-${tab}` }).props.accessibilityLabel,
    ).toBe(labels[index]);
  }
  await ReactTestRenderer.act(() => view.unmount());
});

test.each([
  ['en', 'Done', 'Taken', 'Skipped', 'Missed'],
  ['es', 'Hecho', 'Tomado', 'Omitido', 'No confirmado a tiempo'],
])(
  'groups earlier outcomes separately and expands their details in %s',
  async (language, done, taken, skipped, missed) => {
    const repository = require('../src/reminderRepository');
    repository.reminderRepository = {
      state: jest.fn().mockResolvedValue({
        enabled: true,
        language,
        medicines: [],
        upcoming: [],
        history: [],
        todayDoses: [
          {
            medicineId: 'r',
            name: 'Water plants',
            type: 'reminder',
            scheduledAt: 1000,
            outcome: 'completed',
          },
          {
            medicineId: 'm1',
            name: 'Vitamin A',
            type: 'medicine',
            scheduledAt: 2000,
            outcome: 'completed',
          },
          {
            medicineId: 'm2',
            name: 'Vitamin B',
            type: 'medicine',
            scheduledAt: 3000,
            outcome: 'completed',
          },
          {
            medicineId: 's',
            name: 'Walk',
            type: 'reminder',
            scheduledAt: 4000,
            outcome: 'skipped',
          },
          {
            medicineId: 'x',
            name: 'Exercise',
            type: 'reminder',
            scheduledAt: 5000,
            outcome: 'missed',
          },
        ],
      }),
    };
    let view!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      view = ReactTestRenderer.create(<App />);
    });
    for (const label of [
      `${done} (1)`,
      `${taken} (2)`,
      `${skipped} (1)`,
      `${missed} (1)`,
    ]) {
      expect(
        view.root.findByProps({ accessibilityLabel: label }).props
          .accessibilityState.expanded,
      ).toBe(false);
    }
    const hasName = (name: string) =>
      view.root
        .findAllByType(Text)
        .some(node => JSON.stringify(node.props.children).includes(name));
    expect(hasName('Vitamin A')).toBe(false);
    await ReactTestRenderer.act(() =>
      view.root
        .findByProps({ accessibilityLabel: `${taken} (2)` })
        .props.onPress(),
    );
    expect(hasName('Vitamin A')).toBe(true);
    expect(hasName('Vitamin B')).toBe(true);
    expect(hasName('Water plants')).toBe(false);
    expect(
      view.root.findByProps({ accessibilityLabel: `${taken} (2)` }).props
        .accessibilityState.expanded,
    ).toBe(true);
    await ReactTestRenderer.act(() =>
      view.root
        .findByProps({ accessibilityLabel: `${taken} (2)` })
        .props.onPress(),
    );
    expect(hasName('Vitamin A')).toBe(false);
    await ReactTestRenderer.act(() => view.unmount());
  },
);

test.each(['today', 'reminders'] as const)(
  'back from setup returns to %s',
  async origin => {
    const repo = require('../src/reminderRepository');
    repo.reminderRepository = {
      state: jest.fn().mockResolvedValue({
        enabled: true,
        notifications: true,
        exactAlarms: true,
        language: 'en',
        medicines: [],
        todayDoses: [],
        history: [],
        upcoming: [],
      }),
    };
    let view!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      view = ReactTestRenderer.create(<App />);
    });
    if (origin === 'reminders')
      await ReactTestRenderer.act(() =>
        view.root.findByProps({ testID: 'nav-reminders' }).props.onPress(),
      );
    await ReactTestRenderer.act(() =>
      view.root
        .findAllByType(PillAction)
        .find(button => button.props.title === 'Add reminder')!
        .props.onPress(),
    );
    await ReactTestRenderer.act(() =>
      view.root
        .findByProps({
          accessibilityRole: 'button',
          accessibilityLabel: 'Back',
        })
        .props.onPress(),
    );
    expect(
      view.root.findByProps({ testID: `nav-${origin}` }).props
        .accessibilityState.selected,
    ).toBe(true);
    await ReactTestRenderer.act(() => view.unmount());
  },
);

test.each([
  [
    'en',
    false,
    false,
    'Allow notifications and exact alarms so reminders can arrive on time.',
  ],
  ['en', false, true, 'Allow notifications so your reminders can appear.'],
  [
    'en',
    true,
    false,
    'Allow exact alarms so your reminders can arrive on time.',
  ],
  [
    'es',
    false,
    false,
    'Permite las notificaciones y las alarmas exactas para recibir recordatorios a tiempo.',
  ],
  [
    'es',
    false,
    true,
    'Permite las notificaciones para que aparezcan tus recordatorios.',
  ],
  [
    'es',
    true,
    false,
    'Permite las alarmas exactas para recibir tus recordatorios a tiempo.',
  ],
])(
  'explains which reminder access is missing in %s',
  async (language, notifications, exactAlarms, explanation) => {
    const repository = require('../src/reminderRepository');
    repository.reminderRepository = {
      state: jest.fn().mockResolvedValue({
        enabled: false,
        notifications,
        exactAlarms,
        language,
        medicines: [],
        todayDoses: [],
        history: [],
        upcoming: [],
      }),
    };
    let view!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      view = ReactTestRenderer.create(<App />);
    });
    expect(
      view.root
        .findAllByType(Text)
        .some(text => text.props.children === explanation),
    ).toBe(true);
    const action =
      language === 'en'
        ? 'Review reminder access'
        : 'Revisar acceso a recordatorios';
    await ReactTestRenderer.act(() =>
      view.root
        .findAllByType(PillAction)
        .find(button => button.props.title === action)!
        .props.onPress(),
    );
    expect(
      view.root
        .findAllByType(Text)
        .some(
          text =>
            text.props.children ===
            (language === 'en' ? 'Reminder access' : 'Acceso a recordatorios'),
        ),
    ).toBe(true);
    await ReactTestRenderer.act(() => view.unmount());
  },
);

test.each([
  ['en', true, true],
  ['en', true, false],
  ['en', false, true],
  ['en', false, false],
  ['es', true, true],
  ['es', true, false],
  ['es', false, true],
  ['es', false, false],
])(
  'shows the correct permission card statuses in %s',
  async (language, notifications, exactAlarms) => {
    const repository = require('../src/reminderRepository');
    const openNotificationSettings = jest.fn();
    const openAlarmSettings = jest.fn();
    repository.reminderRepository = {
      state: jest.fn().mockResolvedValue({
        enabled: notifications && exactAlarms,
        notifications,
        exactAlarms,
        language,
        medicines: [],
        todayDoses: [],
        history: [],
        upcoming: [],
      }),
      openNotificationSettings,
      openAlarmSettings,
    };
    let view!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      view = ReactTestRenderer.create(<App />);
    });
    const access =
      language === 'en' ? 'Reminder access' : 'Acceso a recordatorios';
    await ReactTestRenderer.act(() =>
      view.root
        .findAllByProps({
          accessibilityRole: 'button',
          accessibilityLabel: access,
        })[0]
        .props.onPress(),
    );
    const status = (allowed: boolean) =>
      language === 'en'
        ? allowed
          ? 'Allowed'
          : 'Not allowed'
        : allowed
        ? 'Permitidas'
        : 'No permitidas';
    const notificationCard = view.root.findByProps({
      testID: 'access-notifications',
    });
    const alarmCard = view.root.findByProps({ testID: 'access-exact' });
    expect(
      notificationCard
        .findAllByType(Text)
        .some(text => text.props.children === status(notifications)),
    ).toBe(true);
    expect(
      alarmCard
        .findAllByType(Text)
        .some(text => text.props.children === status(exactAlarms)),
    ).toBe(true);
    await ReactTestRenderer.act(async () => {
      await notificationCard.findByType(PillAction).props.onPress();
    });
    expect(openNotificationSettings).toHaveBeenCalledTimes(1);
    await ReactTestRenderer.act(() =>
      alarmCard.findByType(PillAction).props.onPress(),
    );
    expect(openAlarmSettings).toHaveBeenCalledTimes(1);
    await ReactTestRenderer.act(() => view.unmount());
  },
);

test('refreshes permission cards when the app returns from settings', async () => {
  let resume!: (state: 'active') => void;
  const subscription = jest
    .spyOn(AppState, 'addEventListener')
    .mockImplementation((_type, callback) => {
      resume = callback as typeof resume;
      return { remove: jest.fn() };
    });
  const repository = require('../src/reminderRepository');
  const base = {
    enabled: false,
    notifications: false,
    exactAlarms: true,
    language: 'en',
    medicines: [],
    todayDoses: [],
    history: [],
    upcoming: [],
  };
  const state = jest
    .fn()
    .mockResolvedValueOnce(base)
    .mockResolvedValue({ ...base, enabled: true, notifications: true });
  repository.reminderRepository = { state };
  let view!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    view = ReactTestRenderer.create(<App />);
  });
  await ReactTestRenderer.act(() =>
    view.root
      .findAllByProps({
        accessibilityRole: 'button',
        accessibilityLabel: 'Reminder access',
      })[0]
      .props.onPress(),
  );
  expect(
    view.root
      .findByProps({ testID: 'access-notifications' })
      .findAllByType(Text)
      .some(text => text.props.children === 'Not allowed'),
  ).toBe(true);
  await ReactTestRenderer.act(async () => {
    resume('active');
  });
  expect(
    view.root
      .findByProps({ testID: 'access-notifications' })
      .findAllByType(Text)
      .some(text => text.props.children === 'Allowed'),
  ).toBe(true);
  await ReactTestRenderer.act(async () => {
    view.root.findByProps({ accessibilityLabel: 'Back' }).props.onPress();
  });
  expect(view.root.findByProps({ testID: 'nav-today' }).props.accessibilityState.selected).toBe(true);
  expect(state).toHaveBeenCalledTimes(3);
  await ReactTestRenderer.act(() => view.unmount());
  subscription.mockRestore();
});

test('explains that exact alarms are automatic on older Android phones', async () => {
  const subscription = jest
    .spyOn(AppState, 'addEventListener')
    .mockReturnValue({ remove: jest.fn() });
  const os = jest.replaceProperty(Platform, 'OS', 'android');
  const version = jest.spyOn(Platform, 'Version', 'get').mockReturnValue(30);
  const repository = require('../src/reminderRepository');
  repository.reminderRepository = {
    state: jest.fn().mockResolvedValue({
      enabled: true,
      notifications: true,
      exactAlarms: true,
      language: 'en',
      medicines: [],
      todayDoses: [],
      history: [],
      upcoming: [],
    }),
  };
  let view!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    view = ReactTestRenderer.create(<App />);
  });
  await ReactTestRenderer.act(() =>
    view.root
      .findAllByProps({
        accessibilityRole: 'button',
        accessibilityLabel: 'Reminder access',
      })[0]
      .props.onPress(),
  );
  const card = view.root.findByProps({ testID: 'access-exact' });
  expect(
    card
      .findAllByType(Text)
      .some(
        text => text.props.children === 'Automatically allowed on this phone.',
      ),
  ).toBe(true);
  expect(card.findAllByType(PillAction)).toHaveLength(0);
  await ReactTestRenderer.act(() => view.unmount());
  version.mockRestore();
  os.restore();
  subscription.mockRestore();
});

test('does not show a past occurrence as the next reminder', async () => {
  const subscription = jest
    .spyOn(AppState, 'addEventListener')
    .mockReturnValue({ remove: jest.fn() });
  const repo = require('../src/reminderRepository');
  repo.reminderRepository = {
    state: jest.fn().mockResolvedValue({
      enabled: true,
      notifications: true,
      exactAlarms: true,
      language: 'en',
      medicines: [
        { id: 'r', name: 'Water', type: 'reminder', times: ['10:00'] },
      ],
      todayDoses: [],
      history: [],
      upcoming: [{ medicineId: 'r', scheduledAt: 2000 }],
    }),
  };
  let view!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    view = ReactTestRenderer.create(<App />);
  });
  expect(
    view.root
      .findAllByType(Text)
      .some(text => text.props.children === 'Next reminder'),
  ).toBe(false);
  await ReactTestRenderer.act(() => view.unmount());
  subscription.mockRestore();
});

test('does not show tomorrow’s reminder on Today', async () => {
  const subscription = jest
    .spyOn(AppState, 'addEventListener')
    .mockReturnValue({ remove: jest.fn() });
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const repo = require('../src/reminderRepository');
  repo.reminderRepository = {
    state: jest.fn().mockResolvedValue({
      enabled: true,
      notifications: true,
      exactAlarms: true,
      language: 'en',
      medicines: [
        { id: 'r', name: 'Compost', type: 'reminder', times: ['18:05'] },
      ],
      todayDoses: [],
      history: [],
      upcoming: [{ medicineId: 'r', scheduledAt: tomorrow.getTime() }],
    }),
  };
  let view!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    view = ReactTestRenderer.create(<App />);
  });
  expect(
    view.root
      .findAllByType(Text)
      .some(text => text.props.children === 'Next reminder'),
  ).toBe(false);
  await ReactTestRenderer.act(() => view.unmount());
  subscription.mockRestore();
});

test('shows active reminders before paused reminders in their original order', async () => {
  const subscription = jest
    .spyOn(AppState, 'addEventListener')
    .mockReturnValue({ remove: jest.fn() });
  const repo = require('../src/reminderRepository');
  repo.reminderRepository = {
    state: jest.fn().mockResolvedValue({
      enabled: true,
      exactAlarms: true,
      notifications: true,
      language: 'en',
      medicines: [
        { id: 'p', name: 'Paused first', status: 'paused', times: ['09:00'] },
        { id: 'a', name: 'Active first', status: 'active', times: ['10:00'] },
        { id: 'b', name: 'Active second', status: 'active', times: ['11:00'] },
        { id: 'q', name: 'Paused second', status: 'paused', times: ['12:00'] },
      ],
      todayDoses: [],
      history: [],
      upcoming: [],
    }),
  };
  let view!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    view = ReactTestRenderer.create(<App />);
  });
  await ReactTestRenderer.act(() => {
    view.root.findByProps({ testID: 'nav-reminders' }).props.onPress();
  });
  const first = view.root
    .findAllByType(Text)
    .find(node => node.props.children === 'Active first')!;
  const second = view.root
    .findAllByType(Text)
    .find(node => node.props.children === 'Active second')!;
  expect(first.parent!.parent!.parent === second.parent!.parent!.parent).toBe(
    true,
  );
  expect(
    StyleSheet.flatten(first.parent!.parent!.parent!.props.style)?.gap,
  ).toBeGreaterThan(0);
  const names = view.root
    .findAllByType(Text)
    .map(node => node.props.children)
    .filter(
      value =>
        typeof value === 'string' &&
        /^(Active|Paused) (first|second)$/.test(value),
    );
  expect(names).toEqual([
    'Active first',
    'Active second',
    'Paused first',
    'Paused second',
  ]);
  await ReactTestRenderer.act(() => view.unmount());
  subscription.mockRestore();
});

test.each([
  ['en', 'Delete'],
  ['es', 'Eliminar'],
])('confirms deletion in %s', async (language, label) => {
  const subscription = jest
    .spyOn(AppState, 'addEventListener')
    .mockReturnValue({ remove: jest.fn() });
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const setStatus = jest.fn().mockResolvedValue(undefined);
  const repo = require('../src/reminderRepository');
  repo.reminderRepository = {
    state: jest.fn().mockResolvedValue({
      enabled: true,
      exactAlarms: true,
      notifications: true,
      language,
      medicines: [
        { id: 'r', name: 'Water', type: 'reminder', times: ['09:00'] },
      ],
      todayDoses: [],
      history: [],
      upcoming: [],
    }),
    setStatus,
  };
  let view!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    view = ReactTestRenderer.create(<App />);
  });
  await ReactTestRenderer.act(() => {
    view.root.findByProps({ testID: 'nav-reminders' }).props.onPress();
  });
  await ReactTestRenderer.act(() => {
    view.root.findByProps({ accessibilityLabel: label }).props.onPress();
  });
  expect(setStatus).not.toHaveBeenCalled();
  const buttons = alert.mock.calls[0][2]!;
  await ReactTestRenderer.act(async () => {
    await buttons.find(button => button.style === 'destructive')!.onPress!();
  });
  expect(setStatus).toHaveBeenCalledWith('r', 'deleted');
  await ReactTestRenderer.act(() => view.unmount());
  alert.mockRestore();
  subscription.mockRestore();
});

test.each([
  ['en', 'Overdue'],
  ['es', 'Vencido'],
])(
  'shows actionable overdue reminders first in %s',
  async (language, label) => {
    const subscription = jest
      .spyOn(AppState, 'addEventListener')
      .mockReturnValue({ remove: jest.fn() });
    const repo = require('../src/reminderRepository');
    repo.reminderRepository = {
      state: jest.fn().mockResolvedValue({
        enabled: true,
        exactAlarms: true,
        notifications: true,
        language,
        medicines: [
          {
            id: 'p',
            name: 'Paused item',
            status: 'paused',
            type: 'reminder',
            times: ['09:00'],
          },
          {
            id: 'a',
            name: 'Active',
            status: 'active',
            type: 'reminder',
            times: ['09:00'],
          },
          {
            id: 'm',
            name: 'Medicine due',
            status: 'active',
            type: 'medicine',
            times: ['09:00'],
          },
          {
            id: 'r',
            name: 'Reminder due',
            status: 'active',
            type: 'reminder',
            times: ['09:00'],
          },
          {
            id: 'h',
            name: 'Missed only',
            status: 'active',
            type: 'reminder',
            times: ['09:00'],
          },
        ],
        todayDoses: [
          { medicineId: 'm', scheduledAt: 2000, actionable: true },
          { medicineId: 'r', scheduledAt: 3000, actionable: true },
          {
            medicineId: 'h',
            scheduledAt: 1000,
            outcome: 'missed',
            actionable: false,
          },
        ],
        history: [],
        upcoming: [],
      }),
    };
    let view!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      view = ReactTestRenderer.create(<App />);
    });
    await ReactTestRenderer.act(() => {
      view.root.findByProps({ testID: 'nav-reminders' }).props.onPress();
    });
    const text = view.root.findAllByType(Text).map(node => node.props.children);
    expect(
      text.filter(value =>
        [
          'Paused item',
          'Active',
          'Medicine due',
          'Reminder due',
          'Missed only',
        ].includes(value),
      ),
    ).toEqual([
      'Medicine due',
      'Reminder due',
      'Active',
      'Missed only',
      'Paused item',
    ]);
    expect(text.filter(value => value === label)).toHaveLength(2);
    await ReactTestRenderer.act(() => view.unmount());
    subscription.mockRestore();
  },
);

test.each([
  ['en', 'Past', 'Pause'],
  ['es', 'Anteriores', 'Pausar'],
])(
  'groups ended reminders in a collapsed section in %s',
  async (language, past, pause) => {
    const subscription = jest
      .spyOn(AppState, 'addEventListener')
      .mockReturnValue({ remove: jest.fn() });
    const repo = require('../src/reminderRepository');
    repo.reminderRepository = {
      state: jest.fn().mockResolvedValue({
        enabled: true,
        exactAlarms: true,
        notifications: true,
        language,
        medicines: [
          {
            id: 'past',
            name: 'Ended medicine',
            type: 'medicine',
            times: ['09:00'],
            startDate: '2020-01-01',
            endDate: '2020-01-01',
          },
          {
            id: 'due',
            name: 'Due reminder',
            type: 'reminder',
            times: ['09:00'],
            startDate: '2020-01-01',
            endDate: '2020-01-01',
          },
        ],
        todayDoses: [{ medicineId: 'due', scheduledAt: 1, actionable: true }],
        history: [],
        upcoming: [],
      }),
    };
    let view!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      view = ReactTestRenderer.create(<App />);
    });
    await ReactTestRenderer.act(() => {
      view.root.findByProps({ testID: 'nav-reminders' }).props.onPress();
    });
    expect(
      view.root
        .findAllByType(Text)
        .some(node => node.props.children === 'Ended medicine'),
    ).toBe(false);
    expect(
      view.root
        .findAllByType(Text)
        .some(node => node.props.children === 'Due reminder'),
    ).toBe(true);
    const section = view.root
      .findAllByProps({ accessibilityRole: 'button' })
      .find(node => node.props.accessibilityState?.expanded === false)!;
    expect(section.findByType(Text).props.children).toEqual([
      past,
      ' (',
      1,
      ')',
    ]);
    const pauseCount = view.root.findAllByProps({
      accessibilityLabel: pause,
    }).length;
    await ReactTestRenderer.act(() => section.props.onPress());
    expect(
      view.root
        .findAllByType(Text)
        .some(node => node.props.children === 'Ended medicine'),
    ).toBe(true);
    expect(
      view.root.findAllByProps({ accessibilityLabel: pause }),
    ).toHaveLength(pauseCount);
    await ReactTestRenderer.act(() => view.unmount());
    subscription.mockRestore();
  },
);

test.each([
  ['en', 'reminder', 'Edit', 'Delete'],
  ['en', 'medicine', 'Edit', 'Delete'],
  ['es', 'reminder', 'Editar', 'Eliminar'],
  ['es', 'medicine', 'Editar', 'Eliminar'],
])(
  'edits and deletes a past %s %s',
  async (language, type, editLabel, deleteLabel) => {
    const { MedicineSetup } = require('../src/MedicineSetup');
    const subscription = jest
      .spyOn(AppState, 'addEventListener')
      .mockReturnValue({ remove: jest.fn() });
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const item = {
      id: 'old',
      name: 'Old item',
      type,
      instructions: '',
      mode: 'notification',
      times: ['09:00'],
      startDate: '2020-01-01',
      endDate: '2020-01-01',
    };
    const state = {
      enabled: true,
      exactAlarms: true,
      notifications: true,
      language,
      medicines: [item],
      todayDoses: [],
      history: [],
      upcoming: [],
    };
    const editScheduled = jest.fn(async () => {
      item.startDate = '2099-01-01';
      item.endDate = '2099-01-01';
    });
    const setStatus = jest.fn();
    require('../src/reminderRepository').reminderRepository = {
      state: jest.fn(async () => ({ ...state })),
      editScheduled,
      setStatus,
    };
    let view!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      view = ReactTestRenderer.create(<App />);
    });
    await ReactTestRenderer.act(() =>
      view.root.findByProps({ testID: 'nav-reminders' }).props.onPress(),
    );
    const section = view.root
      .findAllByProps({ accessibilityRole: 'button' })
      .find(node => node.props.accessibilityState?.expanded === false)!;
    await ReactTestRenderer.act(() => section.props.onPress());
    await ReactTestRenderer.act(() =>
      view.root
        .findByProps({ accessibilityLabel: deleteLabel })
        .props.onPress(),
    );
    expect(alert).toHaveBeenCalled();
    expect(setStatus).not.toHaveBeenCalled();
    await ReactTestRenderer.act(async () => {
      await alert.mock.calls[0][2]!.find(
        button => button.style === 'destructive',
      )!.onPress!();
    });
    expect(setStatus).toHaveBeenCalledWith('old', 'deleted');
    await ReactTestRenderer.act(() =>
      view.root.findByProps({ accessibilityLabel: editLabel }).props.onPress(),
    );
    await ReactTestRenderer.act(async () =>
      view.root.findByType(MedicineSetup).props.onSave({
        ...item,
        startDate: '2099-01-01',
        endDate: '2099-01-01',
      }),
    );
    expect(editScheduled).toHaveBeenCalled();
    await ReactTestRenderer.act(() =>
      view.root.findByProps({ testID: 'nav-reminders' }).props.onPress(),
    );
    expect(
      view.root
        .findAllByType(Text)
        .some(node => node.props.children === 'Old item'),
    ).toBe(true);
    expect(
      view.root.findAllByProps({ accessibilityState: { expanded: false } }),
    ).toHaveLength(0);
    await ReactTestRenderer.act(() => view.unmount());
    alert.mockRestore();
    subscription.mockRestore();
  },
);

test('selects Spanish in Options and updates the screen immediately', async () => {
  const listener = jest
    .spyOn(AppState, 'addEventListener')
    .mockReturnValue({ remove: jest.fn() });
  const repo = require('../src/reminderRepository');
  let language: 'en' | 'es' = 'en';
  let languagePreference = 'system';
  repo.reminderRepository = {
    state: jest.fn(async () => ({
      enabled: true,
      exactAlarms: true,
      notifications: true,
      language,
      languagePreference,
      medicines: [],
      todayDoses: [],
      history: [],
      upcoming: [],
    })),
    setLanguage: jest.fn(async (choice: string) => {
      languagePreference = choice;
      language = 'es';
    }),
  };
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });
  await ReactTestRenderer.act(() =>
    renderer.root
      .findAllByProps({ accessibilityLabel: 'Reminder access' })[0]
      .props.onPress(),
  );
  expect(renderer.root.findAllByProps({ testID: 'language-es' })).toHaveLength(
    0,
  );
  await ReactTestRenderer.act(() =>
    renderer.root.findByProps({ testID: 'language-dropdown' }).props.onPress(),
  );
  await ReactTestRenderer.act(async () =>
    renderer.root.findByProps({ testID: 'language-es' }).props.onPress(),
  );
  expect(renderer.root.findAllByProps({ testID: 'language-es' })).toHaveLength(
    0,
  );
  expect(repo.reminderRepository.setLanguage).toHaveBeenCalledWith('es');
  expect(
    renderer.root.findByProps({ testID: 'language-dropdown' }).props
      .accessibilityValue.text,
  ).toBe('Español');
  expect(
    renderer.root
      .findAllByType(Text)
      .some(text => text.props.children === 'Acceso a recordatorios'),
  ).toBe(true);
  await ReactTestRenderer.act(async () => renderer.root.findByProps({ accessibilityLabel: 'Volver' }).props.onPress());
  expect(renderer.root.findByProps({ testID: 'nav-today' }).props.accessibilityState.selected).toBe(true);
  await ReactTestRenderer.act(() => renderer.root.findAllByProps({ accessibilityLabel: 'Acceso a recordatorios' })[0].props.onPress());
  expect(renderer.root.findByProps({ testID: 'language-dropdown' }).props.accessibilityValue.text).toBe('Español');
  await ReactTestRenderer.act(() => renderer.unmount());
  listener.mockRestore();
});

test.each([
  [
    'en',
    'reminder',
    'Allow full-screen access',
    'Allowed',
    'Review reminder access',
    'Alarm screen off',
  ],
  [
    'es',
    'medicine',
    'Permitir acceso a pantalla completa',
    'Permitidas',
    'Revisar acceso a recordatorios',
    'Pantalla de alarma desactivada',
  ],
] as const)(
  'explains a saved Alarm and refreshes access on return in %s',
  async (
    language,
    type,
    allowLabel,
    allowedStatus,
    reviewLabel,
    warningTitle,
  ) => {
    let resume!: (state: 'active') => void;
    const subscription = jest
      .spyOn(AppState, 'addEventListener')
      .mockImplementation((_type, callback) => {
        resume = callback as typeof resume;
        return { remove: jest.fn() };
      });
    const repository = require('../src/reminderRepository');
    const openFullScreenSettings = jest.fn().mockResolvedValue(undefined);
    const reminder = {
      id: 'r',
      status: 'active',
      type,
      name: 'Water',
      times: ['09:00'],
    };
    const base = {
      enabled: true,
      notifications: true,
      exactAlarms: true,
      language,
      todayDoses: [],
      upcoming: [],
      history: [],
    };
    const savedAlarm = { ...base, medicines: [{ ...reminder, mode: 'alarm' }] };
    const state = jest
      .fn()
      .mockResolvedValueOnce({ ...savedAlarm, fullScreenAccess: 'denied' })
      .mockResolvedValueOnce({ ...savedAlarm, fullScreenAccess: 'allowed' })
      .mockResolvedValue({ ...savedAlarm, fullScreenAccess: 'denied' });
    repository.reminderRepository = { state, openFullScreenSettings };

    let view!: ReactTestRenderer.ReactTestRenderer;
    const allow = () =>
      view.root
        .findAllByType(PillAction)
        .find(button => button.props.title === allowLabel);
    const foreground = () =>
      ReactTestRenderer.act(async () => resume('active'));
    await ReactTestRenderer.act(async () => {
      view = ReactTestRenderer.create(<App />);
    });
    expect(allow()).toBeUndefined();
    expect(
      view.root
        .findAllByType(Text)
        .some(text => text.props.children === warningTitle),
    ).toBe(true);
    await ReactTestRenderer.act(() =>
      view.root
        .findAllByType(PillAction)
        .find(button => button.props.title === reviewLabel)!
        .props.onPress(),
    );
    const permission = () =>
      view.root.findByProps({ testID: 'access-full-screen' });
    expect(permission().findByType(PillAction).props.title).toBe(allowLabel);
    await ReactTestRenderer.act(async () => allow()!.props.onPress());
    expect(openFullScreenSettings).toHaveBeenCalledTimes(1);

    await foreground();
    expect(allow()).toBeUndefined();
    expect(
      permission()
        .findAllByType(Text)
        .some(text => text.props.children === allowedStatus),
    ).toBe(true);

    await foreground();
    expect(allow()).toBeDefined();
    await ReactTestRenderer.act(() => view.unmount());
    subscription.mockRestore();
  },
);

test.each([['en', 'Back'], ['es', 'Volver']] as const)(
  'leaves Reminder access using the localized Back control in %s',
  async (language, back) => {
    const appState = jest.spyOn(AppState, 'addEventListener').mockReturnValue({ remove: jest.fn() });
    const repo = require('../src/reminderRepository');
    repo.reminderRepository = {
      state: jest.fn().mockResolvedValue({ enabled: true, exactAlarms: true, notifications: true, language, medicines: [], todayDoses: [], upcoming: [] }),
    };
    let view!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => { view = ReactTestRenderer.create(<App />); });
    await ReactTestRenderer.act(() => view.root.findAllByProps({ accessibilityLabel: language === 'en' ? 'Reminder access' : 'Acceso a recordatorios' })[0].props.onPress());
    const button = view.root.findByProps({ accessibilityRole: 'button', accessibilityLabel: back });
    expect(button.findAllByType(Text).some(text => text.props.children === back)).toBe(true);
    await ReactTestRenderer.act(async () => { button.props.onPress(); });
    expect(view.root.findByProps({ testID: 'nav-today' }).props.accessibilityState.selected).toBe(true);
    expect(repo.reminderRepository.state).toHaveBeenCalledTimes(2);
    await ReactTestRenderer.act(() => view.unmount());
    appState.mockRestore();
  },
);


test('system Back leaves Reminder access and preserves the applied sound', async () => {
  const appState = jest.spyOn(AppState, 'addEventListener').mockReturnValue({ remove: jest.fn() });
  let hardwareBack!: () => boolean;
  const listener = jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_event, callback) => {
    hardwareBack = () => callback({} as never) === true;
    return { remove: jest.fn() };
  });
  const repo = require('../src/reminderRepository');
  let notification: string | null = null;
  repo.reminderRepository = {
    state: jest.fn().mockResolvedValue({ enabled: true, exactAlarms: true, notifications: true, language: 'en', medicines: [], todayDoses: [], upcoming: [] }),
    soundDefaults: jest.fn(async () => ({ notification, alarm: null })),
    selectSound: jest.fn().mockResolvedValue(''),
    setSoundDefault: jest.fn(async (_mode: string, value: string | null) => { notification = value; }),
  };
  let view!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => { view = ReactTestRenderer.create(<App />); });
  await ReactTestRenderer.act(async () => { view.root.findAllByProps({ accessibilityLabel: 'Reminder access' })[0].props.onPress(); });
  await ReactTestRenderer.act(async () => { await view.root.findByProps({ accessibilityLabel: 'Notification sound: Phone setting' }).props.onPress(); });
  expect(repo.reminderRepository.setSoundDefault).toHaveBeenCalledWith('notification', '');
  await ReactTestRenderer.act(async () => { expect(hardwareBack()).toBe(true); });
  expect(view.root.findByProps({ testID: 'nav-today' }).props.accessibilityState.selected).toBe(true);
  await ReactTestRenderer.act(async () => { view.root.findAllByProps({ accessibilityLabel: 'Reminder access' })[0].props.onPress(); });
  expect(view.root.findByProps({ accessibilityLabel: 'Notification sound: Silent' })).toBeTruthy();
  await ReactTestRenderer.act(() => view.unmount());
  listener.mockRestore();
  appState.mockRestore();
});
