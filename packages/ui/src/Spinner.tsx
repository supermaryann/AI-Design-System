import type { ContentColor, SpinnerProps } from '@ds/core';
import { ActivityIndicator, View } from 'react-native';
import { withUniwind } from 'uniwind';
import { colorClass, join } from './classes';

/** The platform spinner needs a color value, so this reads it from the token class. */
const PlatformSpinner = withUniwind(ActivityIndicator, {
  color: { fromClassName: 'tokenClassName', styleProperty: 'color' },
});

const platformSize = { sm: 'small', lg: 'large' } as const;

export function Spinner({ label, size = 'sm', intent = 'action', emphasis, className, testID }: SpinnerProps) {
  const access = label === null ? { 'aria-hidden': true } : undefined;
  const name = label === null ? undefined : ({ accessible: true, role: 'progressbar', 'aria-label': label } as const);

  return (
    <View {...access} testID={testID} className={join('shrink-0 items-center justify-center', className)}>
      <PlatformSpinner
        {...name}
        size={platformSize[size]}
        tokenClassName={colorClass('icon', { intent, emphasis } as ContentColor)}
      />
    </View>
  );
}
