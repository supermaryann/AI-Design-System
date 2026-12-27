import type { ContentColor, TextProps } from '@ds/core';
import { createContext, useContext } from 'react';
import { Platform, Text as NativeText } from 'react-native';
import { colorClass, join, typeClass } from './classes';

const IsNested = createContext(false);

export function Text({
  children,
  variant,
  intent,
  emphasis,
  headingLevel,
  tabularNumbers = false,
  numberOfLines,
  selectable,
  className,
  testID,
}: TextProps) {
  const isNested = useContext(IsNested);
  // A nested Text keeps its parent's look for whatever it doesn't set itself.
  const type = variant ?? (isNested ? undefined : 'body.md');
  const hasColor = !isNested || intent !== undefined || emphasis !== undefined;
  // React Native has no heading levels, and its types don't know this web attribute.
  const level = Platform.OS === 'web' && headingLevel ? { 'aria-level': headingLevel } : undefined;

  return (
    <IsNested value={true}>
      <NativeText
        {...level}
        role={headingLevel ? 'heading' : undefined}
        numberOfLines={numberOfLines}
        selectable={selectable}
        testID={testID}
        className={join(
          type && typeClass[type],
          hasColor && colorClass('fg', { intent, emphasis } as ContentColor),
          tabularNumbers && 'tabular-nums',
          className,
        )}
      >
        {children}
      </NativeText>
    </IsNested>
  );
}
