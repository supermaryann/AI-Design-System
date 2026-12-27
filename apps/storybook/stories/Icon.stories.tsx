import type { IconName } from '@ds/core';
import { Icon } from '@ds/ui';
import { View } from 'react-native';
import { expect } from 'storybook/test';
import preview from '../.storybook/preview';

const meta = preview.meta({
  component: Icon,
  tags: ['ai-generated'],
  args: { name: 'info' },
});

const names: IconName[] = ['info', 'success', 'warning', 'danger'];

export const Default = meta.story({});

export const NamesAndSizes = meta.story({
  render: () => (
    <View className="flex-row flex-wrap gap-lg">
      {names.map((name) => (
        <View key={name} className="flex-row items-center gap-sm">
          {(['sm', 'md', 'lg'] as const).map((size) => (
            <Icon key={size} name={name} size={size} intent={name} testID={`${name}-${size}`} />
          ))}
        </View>
      ))}
    </View>
  ),
  play: async ({ canvas }) => {
    for (const [size, pixels] of [['sm', 16], ['md', 20], ['lg', 24]] as const) {
      const drawing = canvas.getByTestId(`info-${size}`).querySelector('svg');
      await expect(drawing?.getBoundingClientRect().width).toBe(pixels);
    }
    // Without a label, icons are hidden from screen readers.
    await expect(canvas.queryByRole('img')).toBeNull();
  },
});

export const Colors = meta.story({
  render: () => (
    <View className="flex-row flex-wrap items-center gap-md">
      <Icon name="info" />
      <Icon name="info" emphasis="subtle" />
      <Icon name="info" intent="action" />
      <View className="rounded-md bg-action-strong p-inset-sm">
        <Icon name="info" intent="action" emphasis="strong" />
      </View>
      <View className="rounded-md bg-danger-strong p-inset-sm">
        <Icon name="danger" intent="danger" emphasis="strong" />
      </View>
    </View>
  ),
});

export const WithLabel = meta.story({
  args: { name: 'warning', intent: 'warning', label: 'Needs attention' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Needs attention' })).toBeVisible();
  },
});
