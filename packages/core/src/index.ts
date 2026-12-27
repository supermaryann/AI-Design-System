// Prop contracts for @ds/ui. The reasons are in docs/specs.
import type { tokens } from '@ds/tokens';
import type { ComponentType, ReactNode } from 'react';

type NameAfter<Prefix extends string, Name = keyof typeof tokens> = Name extends `${Prefix}.${infer Rest}` ? Rest : never;

/** The type tokens, without `type.`. */
export type TextVariant = NameAfter<'type'>;

/** The approved icons. Add one with the spec that needs it. */
export type IconName = 'info' | 'success' | 'warning' | 'danger';

/** Only pairs that have a color token. `strong` is white: use it only on the matching solid fill. */
export type ContentColor =
  | { intent?: 'neutral'; emphasis?: 'default' | 'subtle' }
  | { intent: 'action' | 'danger'; emphasis?: 'default' | 'strong' }
  | { intent: 'info' | 'success' | 'warning'; emphasis?: 'default' };

type Shared = {
  /** Layout only, such as margin, width or flex. */
  className?: string;
  testID?: string;
};

export type TextProps = ContentColor &
  Shared & {
    children: ReactNode;
    /** Default: `body.md`. A nested `Text` keeps its parent's. */
    variant?: TextVariant;
    /** Makes this a heading for screen readers. It doesn't change the look. */
    headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
    /** Same width for every digit, for amounts in columns and numbers that update. */
    tabularNumbers?: boolean;
    /** Cuts longer text. Never use it on amounts, IDs, errors or legal text. */
    numberOfLines?: number;
    /** Lets people copy the text on iOS and Android. Set it on IDs. */
    selectable?: boolean;
  };

export type IconProps = ContentColor &
  Shared & {
    name: IconName;
    /** Default: `md`. */
    size?: 'sm' | 'md' | 'lg';
    /** What a screen reader says. Leave it out when nearby text says the same. */
    label?: string;
  };

export type BadgeProps = Shared & {
  /** One to three words that make sense without the color. */
  children: string;
  /** Default: `neutral`. */
  intent?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
};

export type SpinnerColor =
  | { intent?: 'action'; emphasis?: 'default' | 'strong' }
  | { intent: 'danger'; emphasis: 'strong' }
  | { intent: 'neutral'; emphasis?: 'default' };

export type SpinnerProps = SpinnerColor &
  Shared & {
    /** What is loading. `null` only when visible text beside the spinner says it. */
    label: string | null;
    /** Default: `sm`. */
    size?: 'sm' | 'lg';
  };

export type ProgressBarProps = Shared & {
  label: string;
  /** From 0 to `max`. */
  value: number;
  /** Default: 100. */
  max?: number;
  /** Replaces the percentage, for example "Step 2 of 5". */
  valueText?: string;
};

export type SkeletonTextProps = Shared & {
  /** The variant of the text it stands in for. Default: `body.md`. */
  variant?: TextVariant;
  /** Default: 1. */
  lines?: number;
};

/** `className` sets the width and height. */
export type SkeletonBlockProps = Shared;

/** What @ds/ui must export. */
export type Components = {
  Text: ComponentType<TextProps>;
  Icon: ComponentType<IconProps>;
  Badge: ComponentType<BadgeProps>;
  Spinner: ComponentType<SpinnerProps>;
  ProgressBar: ComponentType<ProgressBarProps>;
  Skeleton: { Text: ComponentType<SkeletonTextProps>; Block: ComponentType<SkeletonBlockProps> };
};
