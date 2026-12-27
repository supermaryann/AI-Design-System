import type { ContentColor, TextVariant } from '@ds/core';

// Whole class names, because Tailwind can't find names that are put together in code.

export const typeClass = {
  'display.lg': 'type-display-lg',
  'heading.lg': 'type-heading-lg',
  'heading.md': 'type-heading-md',
  'heading.sm': 'type-heading-sm',
  'body.lg': 'type-body-lg',
  'body.md': 'type-body-md',
  'body.sm': 'type-body-sm',
  'label.md': 'type-label-md',
  'label.sm': 'type-label-sm',
  'label.xs': 'type-label-xs',
  'code.md': 'type-code-md',
} satisfies Record<TextVariant, string>;

const colorClasses = {
  neutral: {
    default: { fg: 'fg-neutral', icon: 'icon-neutral' },
    subtle: { fg: 'fg-neutral-subtle', icon: 'icon-neutral-subtle' },
  },
  action: {
    default: { fg: 'fg-action', icon: 'icon-action' },
    strong: { fg: 'fg-action-strong', icon: 'icon-action-strong' },
  },
  info: { default: { fg: 'fg-info', icon: 'icon-info' } },
  success: { default: { fg: 'fg-success', icon: 'icon-success' } },
  warning: { default: { fg: 'fg-warning', icon: 'icon-warning' } },
  danger: {
    default: { fg: 'fg-danger', icon: 'icon-danger' },
    strong: { fg: 'fg-danger-strong', icon: 'icon-danger-strong' },
  },
};

export function colorClass(kind: 'fg' | 'icon', { intent = 'neutral', emphasis = 'default' }: ContentColor): string {
  const byEmphasis: Partial<Record<'subtle' | 'default' | 'strong', { fg: string; icon: string }>> = colorClasses[intent];
  // ContentColor only allows pairs that exist, so the fallback is for untyped callers.
  return (byEmphasis[emphasis] ?? colorClasses[intent].default)[kind];
}

export const join = (...classes: (string | false | undefined)[]) => classes.filter(Boolean).join(' ');
