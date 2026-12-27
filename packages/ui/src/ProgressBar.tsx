import type { ProgressBarProps } from '@ds/core';
import { View } from 'react-native';
import { join } from './classes';
import { Text } from './Text';

export function ProgressBar({ label, value, max = 100, valueText, className, testID }: ProgressBarProps) {
  const now = Math.min(Math.max(value || 0, 0), max);
  // Multiply first: 29 / 100 * 100 is 28.999….
  const percent = max > 0 ? (now * 100) / max : 0;
  // Rounds down, so it never says 100% early.
  const shown = valueText ?? `${Math.floor(percent)}%`;

  return (
    <View
      accessible
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={now}
      aria-valuetext={shown}
      testID={testID}
      className={join('gap-xs', className)}
    >
      <View className="flex-row flex-wrap justify-between gap-x-md">
        <Text variant="label.sm" className="shrink">
          {label}
        </Text>
        <Text variant="body.sm" emphasis="subtle" tabularNumbers>
          {shown}
        </Text>
      </View>
      <View className="h-track-md overflow-hidden rounded-full bg-neutral-subtle">
        {percent > 0 && (
          // The edge keeps the fill visible in dark mode. See docs/specs/README.md.
          <View
            className="h-full min-w-track-md rounded-full border-stroke-default border-action bg-action-strong"
            style={{ width: `${percent}%` }}
          />
        )}
      </View>
    </View>
  );
}
