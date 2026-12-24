import { tokens, type TokenName } from '@ds/tokens';
import { core, reference } from '@ds/tokens/reference';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { ScopedTheme, Uniwind, useUniwind } from 'uniwind';

// Documents every token straight from the token build, so new tokens appear here on their own.
// Nothing here is a system component; those start in phase 5. This page may show primitives
// and raw values because it documents them. Components and apps may not.

const names = Object.keys(tokens) as TokenName[];
const inGroup = (prefix: string) => names.filter((name) => name.startsWith(`${prefix}.`));
const classOf = (name: TokenName) => tokens[name].classes[0];
const title = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

const screens = ['compact', 'medium', 'wide'] as const;
const themes = ['light', 'dark', 'system'] as const;

/** One value per screen size, or a single value when they are all the same. */
function byScreen(name: TokenName): unknown[] {
  const token = tokens[name] as Record<string, unknown>;
  return 'value' in token ? [token.value] : screens.map((screen) => token[screen]);
}

const palettes = Object.entries(core)
  .filter(([name]) => name.startsWith('core.color.'))
  .reduce<Record<string, [step: string, hex: string][]>>((all, [name, hex]) => {
    const [, , family = '', step = ''] = name.split('.');
    (all[family] ??= []).push([step, String(hex)]);
    return all;
  }, {});
const { brand = [], ...supporting } = palettes;

export function TokenPage() {
  return (
    <ScrollView className="flex-1 bg-neutral" contentContainerClassName="items-center">
      <View className="w-full max-w-page-max px-page-gutter">
        <View className="gap-lg py-page-section">
          <View className="gap-md">
            <Text accessibilityRole="header" className="type-heading-lg fg-neutral">
              Design tokens
            </Text>
            <Note>
              The brand color is step 600. It fills the main button in light mode. Dark mode uses step 500 for fills and 400
              for links and icons, so both stay readable.
            </Note>
            <ThemeSwitch />
          </View>
          <Ramp steps={brand} />
        </View>

        <Section title="Supporting palettes" note="Neutral carries most of every screen. The others mark status.">
          {Object.entries(supporting).map(([family, steps]) => (
            <View key={family} className="gap-sm">
              <Text className="type-label-md fg-neutral">{title(family)}</Text>
              <Ramp steps={steps} />
            </View>
          ))}
        </Section>

        <Section
          title="In use, light and dark"
          note="A sketch with made-up content to show the colors together. These are not the final components."
        >
          <View className="gap-lg medium:flex-row">
            <ScopedTheme theme="light">
              <Sketch name="Light" />
            </ScopedTheme>
            <ScopedTheme theme="dark">
              <Sketch name="Dark" />
            </ScopedTheme>
          </View>
        </Section>

        <Section title="Color tokens" note="Each has a job and a “not for”. The second line is the class to use in code.">
          <View>
            <ColorGroup title="Backgrounds" prefix="color.bg" startsOpen />
            <ColorGroup title="Text" prefix="color.fg" />
            <ColorGroup title="Borders" prefix="color.border" />
            <ColorGroup title="Icons" prefix="color.icon" />
          </View>
        </Section>

        <Section title="Type" note="Geist. Headings shrink on phones; interface text never does. Samples follow your screen size.">
          <View>
            {inGroup('type').map((name) => (
              <TypeRow key={name} name={name} />
            ))}
          </View>
        </Section>

        <Section title="Spacing, from phone to desktop">
          <Subsection title="The scale" note="Raw steps in px. Tokens below point to these.">
            <View className="flex-row flex-wrap items-end gap-md">
              {Object.entries(core)
                .filter(([name, value]) => name.startsWith('core.space.') && value !== 0)
                .map(([name, value]) => (
                  <View key={name} className="gap-xs">
                    <View className="bg-action-strong" style={{ width: Number(value), height: Number(value) }} />
                    <Text className="type-body-sm fg-neutral-subtle">{value}</Text>
                  </View>
                ))}
            </View>
          </Subsection>
          <Subsection
            title="Spacing tokens"
            note="Three bars mean phone, tablet and desktop. One bar means the same everywhere."
          >
            <Bars names={inGroup('space')} />
          </Subsection>
          <View className="gap-lg medium:flex-row">
            <Subsection title="Roomier rows (B2C), 56 px" className="medium:flex-1">
              <SampleTable cell="px-inset-md py-row-roomy" text="type-body-md" />
            </Subsection>
            <Subsection title="Tighter rows (B2B), 36 px" className="medium:flex-1">
              <SampleTable cell="px-inset-md py-row-tight" text="type-body-sm" />
            </Subsection>
          </View>
        </Section>

        <Section title="Sizes and screens" note="Heights, touch areas, icons, widest content, and where each screen range starts.">
          <View>
            {[...inGroup('size'), ...inGroup('breakpoint')].map((name) => (
              <ValueRow key={name} name={name} />
            ))}
          </View>
        </Section>

        <Section
          title="Corners, lines and shadow"
          note="Only a menu and a dialog cast a shadow. Everything else uses space and thin borders."
        >
          <View className="flex-row flex-wrap gap-lg">
            {[...inGroup('radius'), ...inGroup('shadow')].map((name) => (
              <Box key={name} name={name} />
            ))}
          </View>
          <View>
            {[...inGroup('stroke'), ...inGroup('opacity')].map((name) => (
              <ValueRow key={name} name={name} />
            ))}
          </View>
        </Section>
      </View>
    </ScrollView>
  );
}

function ThemeSwitch() {
  const { theme, hasAdaptiveThemes } = useUniwind();
  const selected = hasAdaptiveThemes ? 'system' : theme;
  return (
    <View className="flex-row flex-wrap items-center gap-sm">
      {themes.map((option) => {
        const isSelected = option === selected;
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            aria-pressed={isSelected}
            className={`h-control-md justify-center rounded-md px-inset-md ${isSelected ? 'bg-action-strong' : 'bg-neutral-subtle'}`}
            onPress={() => Uniwind.setTheme(option)}
          >
            <Text className={`type-label-md ${isSelected ? 'fg-action-strong' : 'fg-neutral'}`}>{title(option)}</Text>
          </Pressable>
        );
      })}
      <Text className="type-body-sm fg-neutral-subtle">Showing {theme} mode</Text>
    </View>
  );
}

function Section({ title: heading, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <View className="gap-lg border-t-stroke-default border-neutral-subtle py-page-section">
      <View className="gap-sm">
        <Text accessibilityRole="header" className="type-heading-md fg-neutral">
          {heading}
        </Text>
        {note ? <Note>{note}</Note> : null}
      </View>
      {children}
    </View>
  );
}

function Subsection({
  title: heading,
  note,
  className = '',
  children,
}: {
  title: string;
  note?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <View className={`gap-md ${className}`}>
      <View className="gap-2xs">
        <Text accessibilityRole="header" className="type-heading-sm fg-neutral">
          {heading}
        </Text>
        {note ? <Note>{note}</Note> : null}
      </View>
      {children}
    </View>
  );
}

function Note({ children }: { children: ReactNode }) {
  return <Text className="max-w-text-max type-body-md fg-neutral-subtle">{children}</Text>;
}

function luminance(hex: string) {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** White or near-black, whichever reads better on this color. */
function readableOn(hex: string) {
  const white = String(core['core.color.neutral.0']);
  const black = String(core['core.color.neutral.950']);
  const contrast = (other: string) => {
    const [high = 0, low = 0] = [luminance(hex), luminance(other)].sort((a, b) => b - a);
    return (high + 0.05) / (low + 0.05);
  };
  return contrast(white) >= contrast(black) ? white : black;
}

function Ramp({ steps }: { steps: [step: string, hex: string][] }) {
  return (
    <View className="flex-row flex-wrap overflow-hidden rounded-lg border-stroke-default border-neutral-subtle medium:flex-nowrap">
      {steps.map(([step, hex]) => (
        <View key={step} className="w-1/4 gap-lg py-row-tight pl-inset-sm medium:w-auto medium:flex-1" style={{ backgroundColor: hex }}>
          <Text className="type-label-sm" style={{ color: readableOn(hex) }}>
            {step}
          </Text>
          <Text className="type-label-xs" style={{ color: readableOn(hex) }}>
            {hex.toUpperCase()}
          </Text>
        </View>
      ))}
    </View>
  );
}

const statuses = [
  { label: 'In review', glyph: 'i', bg: 'bg-info-subtle', fg: 'fg-info', icon: 'icon-info' },
  { label: 'Verified', glyph: '✓', bg: 'bg-success-subtle', fg: 'fg-success', icon: 'icon-success' },
  { label: 'Expires soon', glyph: '!', bg: 'bg-warning-subtle', fg: 'fg-warning', icon: 'icon-warning' },
  { label: 'Blocked', glyph: '×', bg: 'bg-danger-subtle', fg: 'fg-danger', icon: 'icon-danger' },
];
const actions = [
  { label: 'Continue', box: 'bg-action-strong', text: 'fg-action-strong' },
  { label: 'Cancel', box: 'bg-neutral border-stroke-default border-neutral', text: 'fg-action-strong' },
  { label: 'Delete', box: 'bg-danger-strong', text: 'fg-danger-strong' },
  { label: 'Disabled', box: 'bg-neutral-subtle-disabled', text: 'fg-neutral-disabled' },
];
const actionStates = [
  {
    label: 'Focused',
    box: 'bg-action-strong outline-stroke-strong outline-action-focus outline-offset-stroke-gap',
    text: 'fg-action-strong',
  },
  { label: 'Hover', box: 'bg-action-strong-hover', text: 'fg-action-strong' },
  { label: 'Pressed', box: 'bg-action-strong-pressed', text: 'fg-action-strong' },
];

function Sketch({ name }: { name: string }) {
  return (
    <View className="gap-md rounded-lg border-stroke-default border-neutral-subtle bg-neutral p-inset-lg medium:flex-1">
      <View className="gap-2xs">
        <Text className="type-heading-md fg-neutral">{name} account overview</Text>
        <Text className="type-body-sm fg-neutral-subtle">Updated 2 minutes ago</Text>
      </View>
      <View className="gap-xs rounded-lg border-stroke-default border-neutral-subtle p-inset-lg">
        <Text className="type-body-sm fg-neutral-subtle">Total balance</Text>
        <Text className="type-heading-lg fg-neutral tabular-nums">$48,210.50</Text>
        <Text className="type-body-sm fg-action underline">View details</Text>
      </View>
      <View className="flex-row flex-wrap gap-sm">
        {statuses.map(({ label, glyph, bg, fg, icon }) => (
          <View key={label} className={`flex-row gap-xs rounded-full px-inset-sm ${bg}`}>
            <Text className={`type-label-xs ${icon}`}>{glyph}</Text>
            <Text className={`type-label-xs ${fg}`}>{label}</Text>
          </View>
        ))}
      </View>
      <View className="gap-xs">
        <Text className="type-label-sm fg-neutral">Email</Text>
        <View className="h-control-md justify-center rounded-md border-stroke-default border-neutral px-inset-md">
          <Text className="type-body-md fg-neutral-subtle">name@example.com</Text>
        </View>
      </View>
      {[actions, actionStates].map((row, index) => (
        <View key={index} className="flex-row flex-wrap gap-sm">
          {row.map(({ label, box, text }) => (
            <View key={label} className={`h-control-md justify-center rounded-md px-inset-md ${box}`}>
              <Text className={`type-label-md ${text}`}>{label}</Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

function ColorGroup({ title: heading, prefix, startsOpen = false }: { title: string; prefix: string; startsOpen?: boolean }) {
  const [isOpen, setOpen] = useState(startsOpen);
  const group = inGroup(prefix);
  return (
    <View className="border-t-stroke-default border-neutral-subtle">
      <Pressable
        accessibilityRole="button"
        aria-expanded={isOpen}
        className="min-h-target-touch flex-row items-center gap-sm"
        onPress={() => setOpen(!isOpen)}
      >
        <Text className="type-label-md icon-neutral">{isOpen ? '▾' : '▸'}</Text>
        <Text className="type-label-md fg-neutral">
          {heading} ({group.length})
        </Text>
      </Pressable>
      {isOpen ? (
        <View>
          <View className="hidden wide:flex wide:flex-row wide:gap-md wide:pb-inset-sm">
            <Text className="flex-3 type-label-sm fg-neutral-subtle">Token</Text>
            <Text className="flex-2 type-label-sm fg-neutral-subtle">Light</Text>
            <Text className="flex-2 type-label-sm fg-neutral-subtle">Dark</Text>
            <Text className="flex-3 type-label-sm fg-neutral-subtle">For</Text>
            <Text className="flex-3 type-label-sm fg-neutral-subtle">Not for</Text>
          </View>
          {group.map((name) => (
            <ColorRow key={name} name={name} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

function ColorRow({ name }: { name: TokenName }) {
  const token = tokens[name] as { light?: string; dark?: string };
  const { use, avoid, light, dark } = reference[name];
  return (
    <View className="gap-sm border-t-stroke-default border-neutral-subtle py-row-roomy wide:flex-row wide:gap-md">
      <View className="wide:flex-3">
        <TokenName name={name} />
      </View>
      <View className="flex-row gap-md wide:flex-4">
        <Chip hex={token.light} source={light} mode="light" />
        <Chip hex={token.dark} source={dark} mode="dark" />
      </View>
      <Text className="type-body-sm fg-neutral wide:flex-3">{use}</Text>
      <Text className="type-body-sm fg-neutral-subtle wide:flex-3">
        <Text className="wide:hidden">Not for: </Text>
        {avoid}
      </Text>
    </View>
  );
}

function Chip({ hex, source, mode }: { hex?: string; source?: string; mode: string }) {
  return (
    <View className="flex-1 flex-row items-center gap-sm" accessibilityLabel={`${mode}: ${source}, ${hex}`}>
      <View className="h-control-sm w-1/4 rounded-sm border-stroke-default border-neutral-subtle" style={{ backgroundColor: hex }} />
      <View className="flex-1">
        <Text className="type-body-sm fg-neutral">{source}</Text>
        <Text className="type-label-xs fg-neutral-subtle">{hex?.toUpperCase()}</Text>
      </View>
    </View>
  );
}

function TokenName({ name }: { name: TokenName }) {
  return (
    <View>
      <Text className="type-body-sm fg-neutral">{name}</Text>
      <Text className="type-code-md fg-neutral-subtle">{classOf(name)}</Text>
    </View>
  );
}

const samples: Record<string, string> = {
  display: 'Know where your money is',
  heading: 'Account activity',
  body: 'Your transfer is on its way.',
  label: 'Send money',
  code: 'TXN-4821-0093-77F',
};

function TypeRow({ name }: { name: TokenName }) {
  const values = byScreen(name) as { fontSize: number; lineHeight: number }[];
  const sizes = values.map(({ fontSize, lineHeight }) => `${fontSize}/${lineHeight}`).join(', ');
  return (
    <View className="gap-sm border-t-stroke-default border-neutral-subtle py-row-roomy">
      <Text className={`fg-neutral ${classOf(name)}`}>{samples[name.split('.')[1] ?? '']}</Text>
      <View className="gap-x-md wide:flex-row">
        <Text className="type-code-md fg-neutral">{classOf(name)}</Text>
        <Text className="type-body-sm fg-neutral-subtle wide:flex-1">
          {sizes} px{values.length > 1 ? ' on phone, tablet, desktop' : ' everywhere'}. {reference[name].use}.
        </Text>
      </View>
    </View>
  );
}

const screenNames = ['phone', 'tablet', 'desktop'];

function Bars({ names: group }: { names: TokenName[] }) {
  const widest = Math.max(...group.flatMap((name) => byScreen(name).map(Number)));
  return (
    <View>
      {group.map((name) => {
        const values = byScreen(name).map(Number);
        return (
          <View key={name} className="gap-sm border-t-stroke-default border-neutral-subtle py-row-roomy medium:flex-row medium:gap-md">
            <View className="medium:flex-1">
              <TokenName name={name} />
            </View>
            <View className="gap-xs medium:flex-3">
              {values.map((value, index) => (
                <View key={index} className="flex-row items-center gap-md">
                  <View className="flex-3">
                    <View className="rounded-sm bg-action-strong" style={{ width: `${(value / widest) * 100}%`, height: 12 }} />
                  </View>
                  <Text className="flex-1 type-body-sm fg-neutral-subtle">
                    {value} px{values.length > 1 ? `, ${screenNames[index]}` : ''}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const transactions = [
  ['Rent', '−$1,450.00'],
  ['Salary', '+$4,200.00'],
  ['Groceries', '−$86.12'],
  ['Transfer to savings', '−$500.00'],
];

function SampleTable({ cell, text }: { cell: string; text: string }) {
  return (
    <View>
      {transactions.map(([label, amount]) => (
        <View key={label} className={`flex-row justify-between border-t-stroke-default border-neutral-subtle ${cell}`}>
          <Text className={`fg-neutral ${text}`}>{label}</Text>
          <Text className={`fg-neutral tabular-nums ${text}`}>{amount}</Text>
        </View>
      ))}
    </View>
  );
}

function ValueRow({ name }: { name: TokenName }) {
  const { use, avoid } = reference[name];
  const [value] = byScreen(name);
  return (
    <View className="gap-sm border-t-stroke-default border-neutral-subtle py-row-roomy wide:flex-row wide:gap-md">
      <View className="wide:flex-3">
        <TokenName name={name} />
      </View>
      <Text className="type-body-sm fg-neutral wide:flex-1">{name.startsWith('opacity') ? String(value) : `${value} px`}</Text>
      <Text className="type-body-sm fg-neutral wide:flex-3">{use}</Text>
      <Text className="type-body-sm fg-neutral-subtle wide:flex-3">{avoid ? `Not for: ${avoid}` : ''}</Text>
    </View>
  );
}

function Box({ name }: { name: TokenName }) {
  const [value] = byScreen(name);
  return (
    <View
      className={`w-full items-center border-stroke-default border-neutral-subtle bg-neutral p-inset-lg medium:w-1/4 ${name.startsWith('shadow') ? 'rounded-lg' : ''} ${classOf(name)}`}
    >
      <Text className="type-code-md fg-neutral">{name}</Text>
      <Text className="type-body-sm fg-neutral-subtle">
        {name.startsWith('shadow') ? reference[name].use : `${value} px`}
      </Text>
    </View>
  );
}
