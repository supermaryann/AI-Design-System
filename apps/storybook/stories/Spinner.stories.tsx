import { Spinner, Text } from '@ds/ui';
import { View } from 'react-native';
import { expect } from 'storybook/test';
import preview from '../.storybook/preview';

const meta = preview.meta({
  component: Spinner,
  tags: ['ai-generated'],
  args: { label: 'Loading accounts' },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const spinner = canvas.getByRole('progressbar', { name: 'Loading accounts' });
    // No value means unknown progress.
    await expect(spinner).not.toHaveAttribute('aria-valuenow');
  },
});

export const Large = meta.story({ args: { size: 'lg' } });

export const BesideText = meta.story({
  render: () => (
    <View className="flex-row items-center gap-sm">
      <Spinner label={null} />
      <Text>Loading accounts</Text>
    </View>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('progressbar')).toBeNull();
  },
});

export const Colors = meta.story({
  render: () => (
    <View className="flex-row flex-wrap items-center gap-md">
      <Spinner label="Loading" />
      <Spinner label="Loading" intent="neutral" />
      <View className="rounded-md bg-action-strong p-inset-sm">
        <Spinner label="Saving" intent="action" emphasis="strong" />
      </View>
      <View className="rounded-md bg-danger-strong p-inset-sm">
        <Spinner label="Deleting" intent="danger" emphasis="strong" />
      </View>
    </View>
  ),
});
