import type { SkeletonBlockProps, SkeletonTextProps } from '@ds/core';
import { View } from 'react-native';
import { join } from './classes';
import { Text } from './Text';

function SkeletonText({ variant = 'body.md', lines = 1, className, testID }: SkeletonTextProps) {
  return (
    <View aria-hidden testID={testID} className={className}>
      {Array.from({ length: lines }, (_, index) => (
        <View key={index} className={lines > 1 && index === lines - 1 ? 'w-3/5' : 'w-full'}>
          {/* An empty line of the real text sets the height, so nothing moves when the text arrives. */}
          <Text variant={variant}>{'\u00a0'}</Text>
          <View className="absolute inset-0 py-inset-xs">
            <View className="flex-1 rounded-sm bg-neutral-subtle" />
          </View>
        </View>
      ))}
    </View>
  );
}

function SkeletonBlock({ className, testID }: SkeletonBlockProps) {
  return <View aria-hidden testID={testID} className={join('rounded-lg bg-neutral-subtle', className)} />;
}

export const Skeleton = { Text: SkeletonText, Block: SkeletonBlock };
