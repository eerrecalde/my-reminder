import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { TextInput } from 'react-native';
import { MedicineSetup } from '../src/MedicineSetup';

test('starts with a name and optional multiline details', async () => {
  let view!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    view = ReactTestRenderer.create(
      <MedicineSetup language="en" onExit={() => {}} onSave={() => {}} />,
    );
  });
  const fields = view.root.findAllByType(TextInput);
  expect(fields).toHaveLength(2);
  expect(fields[0].props.accessibilityLabel).toBe('Reminder name');
  expect(fields[1].props.accessibilityLabel).toBe('Details (optional)');
  expect(fields[1].props.multiline).toBe(true);
});

test('shows multiline Unicode details during review and saves them', async () => {
  const save = jest.fn();
  let view!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    view = ReactTestRenderer.create(
      <MedicineSetup
        language="en"
        onExit={() => {}}
        onSave={save}
        now={new Date(2026, 5, 1, 8)}
        selectTime={async () => '09:00'}
      />,
    );
  });
  const fields = view.root.findAllByType(TextInput);
  await ReactTestRenderer.act(() => {
    fields[0].props.onChangeText('Water');
    fields[1].props.onChangeText('Café ☕\nSecond line');
  });
  const press = async (label: string) =>
    ReactTestRenderer.act(async () => {
      const node = view.root.findAll(
        n =>
          n.props.accessibilityRole === 'button' &&
          (n.props.accessibilityLabel === label || n.props.title === label),
      )[0];
      await node.props.onPress();
    });
  await press('Next');
  await press('Select a time');
  await press('Review');
  expect(
    view.root.findAll(n => n.props.children === 'Café ☕\nSecond line').length,
  ).toBeGreaterThan(0);
  await press('Save reminder');
  expect(save).toHaveBeenCalledWith(
    expect.objectContaining({
      type: 'reminder',
      instructions: 'Café ☕\nSecond line',
    }),
  );
});

test('editing can clear details and still save the reminder', async () => {
  const save = jest.fn();
  let view!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    view = ReactTestRenderer.create(
      <MedicineSetup
        language="en"
        onExit={() => {}}
        onSave={save}
        now={new Date(2026, 5, 1, 8)}
        initial={{
          type: 'reminder',
          name: 'Visit',
          instructions: 'Old details',
          mode: 'alarm',
          startDate: '2026-06-04',
          endDate: '2026-06-04',
          times: ['09:00'],
        }}
      />,
    );
  });
  const details = view.root.findAllByType(TextInput)[1];
  expect(details.props.value).toBe('Old details');
  expect(details.props.maxLength).toBe(2000);
  await ReactTestRenderer.act(() => details.props.onChangeText('  \n  '));
  for (const label of ['Next', 'Review', 'Save reminder']) {
    await ReactTestRenderer.act(async () => {
      const button = view.root.findAll(
        n =>
          n.props.accessibilityRole === 'button' &&
          n.props.accessibilityLabel === label,
      )[0];
      await button.props.onPress();
    });
  }
  expect(save).toHaveBeenCalledWith(
    expect.objectContaining({ instructions: '', mode: 'alarm' }),
  );
});
