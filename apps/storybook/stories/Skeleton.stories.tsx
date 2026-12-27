import type { TextVariant } from '@ds/core';
import { Skeleton, Text } from '@ds/ui';
import { View } from 'react-native';
import { expect } from 'storybook/test';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Skeleton',
  component: Skeleton.Text,
  subcomponents: { 'Skeleton.Block': Skeleton.Block },
  tags: ['ai-generated'],
});

export const Default = meta.story({});

export const Lines = meta.story({ args: { lines: 3 } });

export const Block = meta.story({ render: () => <Skeleton.Block className="aspect-video w-1/2" /> });

/** The same layout as the real card, with visible text that says it is loading. */
export const Card = meta.story({
  render: () => (
    <View className="gap-sm">
      <Text emphasis="subtle">Loading accounts</Text>
      <View aria-busy className="gap-md rounded-lg border-stroke-default border-neutral-subtle p-inset-lg">
        <Skeleton.Text variant="heading.sm" className="w-1/2" />
        <Skeleton.Text lines={3} />
        <Skeleton.Block className="aspect-video" />
      </View>
    </View>
  ),
});

const variants: TextVariant[] = ['heading.lg', 'heading.sm', 'body.md', 'body.sm', 'code.md'];

/** Nothing may move when the text arrives. */
export const SameHeightAsText = meta.story({
  render: () => (
    <View className="gap-md">
      {variants.map((variant) => (
        <View key={variant} className="flex-row items-start gap-md">
          <View className="flex-1" testID={`${variant}-text`}>
            <Text variant={variant}>{'One\nTwo\nThree'}</Text>
          </View>
          <View className="flex-1" testID={`${variant}-skeleton`}>
            <Skeleton.Text variant={variant} lines={3} />
          </View>
        </View>
      ))}
    </View>
  ),
  play: async ({ canvas }) => {
    const height = (id: string) => canvas.getByTestId(id).getBoundingClientRect().height;
    for (const variant of variants) {
      await expect(height(`${variant}-skeleton`)).toBe(height(`${variant}-text`));
      await expect(canvas.getByTestId(`${variant}-skeleton`).firstElementChild).toHaveAttribute('aria-hidden', 'true');
    }
  },
});
