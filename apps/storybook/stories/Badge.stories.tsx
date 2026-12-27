import { tokens } from '@ds/tokens';
import { Badge } from '@ds/ui';
import { View } from 'react-native';
import { expect } from 'storybook/test';
import preview from '../.storybook/preview';
import { toHex } from './to-hex';

const meta = preview.meta({
  component: Badge,
  tags: ['ai-generated'],
  args: { children: 'Verified', intent: 'success' },
});

export const Default = meta.story({});

export const Statuses = meta.story({
  render: () => (
    <View className="flex-row flex-wrap gap-sm">
      <Badge testID="neutral">Draft</Badge>
      <Badge testID="info" intent="info">
        In review
      </Badge>
      <Badge testID="success" intent="success">
        Verified
      </Badge>
      <Badge testID="warning" intent="warning">
        Expires soon
      </Badge>
      <Badge testID="danger" intent="danger">
        Blocked
      </Badge>
    </View>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId('neutral').querySelector('svg')).toBeNull();
    for (const status of ['info', 'success', 'warning', 'danger']) {
      const badge = canvas.getByTestId(status);
      // The icon is there, but a screen reader gets only the label.
      await expect(badge.querySelector('[aria-hidden="true"] svg')).not.toBeNull();
      await expect(badge.getBoundingClientRect().height).toBe(24);
    }
  },
});

export const KeepsItsWidth = meta.story({
  render: () => (
    <View testID="parent">
      <Badge intent="warning">Expires soon</Badge>
    </View>
  ),
  play: async ({ canvas }) => {
    const pill = canvas.getByText('Expires soon').parentElement as HTMLElement;
    await expect(pill.getBoundingClientRect().width).toBeLessThan(canvas.getByTestId('parent').getBoundingClientRect().width / 2);
  },
});

/** Proves that the token classes load in Storybook. */
export const CssCheck = meta.story({
  args: { children: 'Verified', intent: 'success' },
  play: async ({ canvas }) => {
    const pill = canvas.getByText('Verified').parentElement as HTMLElement;
    await expect(toHex(getComputedStyle(pill).backgroundColor)).toBe(tokens['color.bg.success.subtle.default'].light);
  },
});
