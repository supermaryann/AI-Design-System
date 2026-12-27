import type { TextVariant } from '@ds/core';
import { Text } from '@ds/ui';
import { View } from 'react-native';
import { expect } from 'storybook/test';
import preview from '../.storybook/preview';

const meta = preview.meta({
  component: Text,
  tags: ['ai-generated'],
  args: { children: 'Your transfer is on its way.' },
});

const samples: Record<TextVariant, string> = {
  'display.lg': 'Know where your money is',
  'heading.lg': 'Account overview',
  'heading.md': 'Recent activity',
  'heading.sm': 'Savings account',
  'body.lg': 'One place for every account you own.',
  'body.md': 'Your transfer is on its way.',
  'body.sm': 'It usually arrives in 1 to 2 days.',
  'label.md': 'Send money',
  'label.sm': 'Account name',
  'label.xs': 'Verified',
  'code.md': 'TXN-4821-0093-77F',
};

export const Default = meta.story({});

export const Variants = meta.story({
  render: () => (
    <View className="gap-md">
      {(Object.keys(samples) as TextVariant[]).map((variant) => (
        <Text key={variant} variant={variant}>
          {samples[variant]}
        </Text>
      ))}
    </View>
  ),
  play: async ({ canvas }) => {
    // Big text is not a heading until it has a level.
    await expect(canvas.queryByRole('heading')).toBeNull();
    await expect(getComputedStyle(canvas.getByText(samples['code.md'])).fontFamily).toContain('GeistMono_400Regular');
  },
});

export const Colors = meta.story({
  render: () => (
    <View className="gap-sm">
      <Text>Neutral</Text>
      <Text emphasis="subtle">Neutral, subtle</Text>
      <Text intent="action">Action</Text>
      <Text intent="info">Info</Text>
      <Text intent="success">Success</Text>
      <Text intent="warning">Warning</Text>
      <Text intent="danger">Danger</Text>
      <View className="flex-row gap-sm">
        <View className="rounded-md bg-action-strong p-inset-md">
          <Text intent="action" emphasis="strong">
            Action, strong
          </Text>
        </View>
        <View className="rounded-md bg-danger-strong p-inset-md">
          <Text intent="danger" emphasis="strong">
            Danger, strong
          </Text>
        </View>
      </View>
    </View>
  ),
});

export const Heading = meta.story({
  args: { children: 'Recent activity', variant: 'heading.md', headingLevel: 2 },
  play: async ({ canvas }) => {
    const heading = canvas.getByRole('heading', { level: 2, name: 'Recent activity' });
    await expect(heading.tagName).toBe('H2');
  },
});

export const Nested = meta.story({
  render: () => (
    <Text variant="heading.sm">
      Transfer <Text intent="danger">failed</Text>, <Text emphasis="subtle">try again</Text> <Text>soon</Text>
    </Text>
  ),
  play: async ({ canvas }) => {
    const parent = getComputedStyle(canvas.getByText(/^Transfer/));
    const colored = getComputedStyle(canvas.getByText('failed'));
    await expect(colored.fontSize).toBe(parent.fontSize);
    await expect(colored.fontFamily).toBe(parent.fontFamily);
    await expect(colored.color).not.toBe(parent.color);
    await expect(getComputedStyle(canvas.getByText('soon')).color).toBe(parent.color);
  },
});

export const TabularNumbers = meta.story({
  render: () => (
    <View className="items-start">
      <Text tabularNumbers>$1,111.11</Text>
      <Text tabularNumbers>$8,888.88</Text>
    </View>
  ),
  play: async ({ canvas }) => {
    await document.fonts.ready;
    const [ones, eights] = ['$1,111.11', '$8,888.88'].map((text) => canvas.getByText(text).getBoundingClientRect().width);
    await expect(ones).toBe(eights);
  },
});

export const CutToOneLine = meta.story({
  args: {
    numberOfLines: 1,
    className: 'max-w-text-max',
    children:
      'A long note that somebody added to a transfer, with far more detail than one line on this screen has room for, so the end is cut.',
  },
});
