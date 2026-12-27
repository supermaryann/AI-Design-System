import type { BadgeProps } from '@ds/core';
import { View } from 'react-native';
import { join } from './classes';
import { Icon } from './Icon';
import { Text } from './Text';

const fillClass = {
  neutral: 'bg-neutral-subtle',
  info: 'bg-info-subtle',
  success: 'bg-success-subtle',
  warning: 'bg-warning-subtle',
  danger: 'bg-danger-subtle',
};

export function Badge({ children, intent = 'neutral', className, testID }: BadgeProps) {
  return (
    // The outer row lets the pill keep its own width when a parent stretches its children.
    <View testID={testID} className={join('shrink-0 flex-row items-center', className)}>
      <View className={join('flex-row items-center gap-sm rounded-full px-inset-sm py-inset-xs', fillClass[intent])}>
        {intent !== 'neutral' && <Icon name={intent} size="sm" intent={intent} />}
        <Text variant="label.xs" intent={intent} className="web:whitespace-nowrap">
          {children}
        </Text>
      </View>
    </View>
  );
}
