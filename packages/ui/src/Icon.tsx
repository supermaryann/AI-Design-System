import type { ContentColor, IconName, IconProps } from '@ds/core';
import type { LucideIcon } from 'lucide-react-native';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import Info from 'lucide-react-native/icons/info';
import OctagonX from 'lucide-react-native/icons/octagon-x';
import TriangleAlert from 'lucide-react-native/icons/triangle-alert';
import { View } from 'react-native';
import { withUniwind } from 'uniwind';
import { colorClass, join } from './classes';

/** Lucide needs a color value, so this reads it from the token class. */
const withTokenColor = (icon: LucideIcon) =>
  withUniwind(icon, { color: { fromClassName: 'tokenClassName', styleProperty: 'color' } });

const icons = {
  info: withTokenColor(Info),
  success: withTokenColor(CircleCheck),
  warning: withTokenColor(TriangleAlert),
  danger: withTokenColor(OctagonX),
} satisfies Record<IconName, unknown>;

const sizeClass = { sm: 'size-icon-sm', md: 'size-icon-md', lg: 'size-icon-lg' };

export function Icon({ name, size = 'md', label, intent, emphasis, className, testID }: IconProps) {
  const Drawing = icons[name];
  const access = label ? ({ accessible: true, role: 'img', 'aria-label': label } as const) : { 'aria-hidden': true };

  return (
    <View {...access} testID={testID} className={join('shrink-0', sizeClass[size], className)}>
      <Drawing size="100%" tokenClassName={colorClass('icon', { intent, emphasis } as ContentColor)} />
    </View>
  );
}
