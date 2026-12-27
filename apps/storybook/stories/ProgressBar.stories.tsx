import { tokens } from '@ds/tokens';
import { ProgressBar } from '@ds/ui';
import { View } from 'react-native';
import { expect } from 'storybook/test';
import preview from '../.storybook/preview';
import { toHex } from './to-hex';

const meta = preview.meta({
  component: ProgressBar,
  tags: ['ai-generated'],
  args: { label: 'Uploading documents', value: 60 },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('progressbar', { name: 'Uploading documents' });
    await expect(bar).toHaveAttribute('aria-valuenow', '60');
    await expect(bar).toHaveAttribute('aria-valuemin', '0');
    await expect(bar).toHaveAttribute('aria-valuemax', '100');
    await expect(bar).toHaveAttribute('aria-valuetext', '60%');
  },
});

export const Steps = meta.story({
  args: { label: 'Setting up your account', value: 2, max: 5, valueText: 'Step 2 of 5' },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('progressbar');
    await expect(bar).toHaveAttribute('aria-valuenow', '2');
    await expect(bar).toHaveAttribute('aria-valuemax', '5');
    await expect(bar).toHaveAttribute('aria-valuetext', 'Step 2 of 5');
    await expect(canvas.getByText('Step 2 of 5')).toBeVisible();
  },
});

/** Below 0, empty, almost empty, a value that rounds badly, almost full, full, and above the end. */
export const Edges = meta.story({
  render: () => (
    <View className="gap-md">
      {[-5, 0, 0.2, 29, 99.9, 100, 120].map((value) => (
        <ProgressBar key={value} label={`Value ${value}`} value={value} />
      ))}
    </View>
  ),
  play: async ({ canvas }) => {
    const shown = canvas.getAllByRole('progressbar').map((bar) => bar.getAttribute('aria-valuetext'));
    await expect(shown).toEqual(['0%', '0%', '0%', '29%', '99%', '100%', '100%']);

    const track = (name: string) => canvas.getByRole('progressbar', { name }).lastElementChild as HTMLElement;
    await expect(track('Value 0').childElementCount).toBe(0);
    // Never narrower than it is tall, so the end stays round.
    await expect(track('Value 0.2').firstElementChild?.getBoundingClientRect().width).toBe(8);
    await expect(track('Value 120').firstElementChild?.getBoundingClientRect().width).toBe(
      track('Value 120').getBoundingClientRect().width,
    );
  },
});

export const LongLabel = meta.story({
  render: () => (
    <View className="w-1/2">
      <ProgressBar
        label="Checking your identity documents against the public register"
        value={3}
        max={4}
        valueText="3 of 4 documents"
      />
    </View>
  ),
});

/** In dark mode the edge around the fill is what keeps it visible. */
export const DarkEdge = meta.story({
  globals: { theme: 'dark' },
  play: async ({ canvas }) => {
    const fill = canvas.getByRole('progressbar').lastElementChild?.firstElementChild as HTMLElement;
    await expect(toHex(getComputedStyle(fill).borderColor)).toBe(tokens['color.border.action.default.default'].dark);
    await expect(toHex(getComputedStyle(fill).backgroundColor)).toBe(tokens['color.bg.action.strong.default'].dark);
  },
});
