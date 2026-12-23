import './global.css';

import { tokens, type TokenName } from '@ds/tokens';
import { Geist_400Regular } from '@expo-google-fonts/geist/400Regular';
import { Geist_500Medium } from '@expo-google-fonts/geist/500Medium';
import { Geist_600SemiBold } from '@expo-google-fonts/geist/600SemiBold';
import { GeistMono_400Regular } from '@expo-google-fonts/geist-mono/400Regular';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Uniwind, useUniwind } from 'uniwind';

// Shows every token straight from the token build, so new tokens appear here on their own.
// These are not system components; those start in phase 5.

const names = Object.keys(tokens) as TokenName[];
const inGroup = (prefix: string) => names.filter((name) => name.startsWith(`${prefix}.`));
const classOf = (name: TokenName) => tokens[name].classes[0];

const themes = ['light', 'dark', 'system'] as const;

export default function App() {
  const [fontsReady] = useFonts({
    Geist_400Regular,
    Geist_500Medium,
    Geist_600SemiBold,
    GeistMono_400Regular,
  });
  const { theme, hasAdaptiveThemes } = useUniwind();
  const selected = hasAdaptiveThemes ? 'system' : theme;

  if (!fontsReady) return null;

  return (
    <ScrollView className="flex-1 bg-neutral" contentContainerClassName="items-center">
      <View className="w-full max-w-page-max gap-page-section px-page-gutter py-page-section">
        <View className="gap-md">
          <Text accessibilityRole="header" className="type-heading-lg fg-neutral">
            Design tokens
          </Text>
          <View className="flex-row flex-wrap gap-sm">
            {themes.map((option) => (
              <Pressable
                key={option}
                accessibilityRole="button"
                accessibilityState={{ selected: option === selected }}
                className={`h-control-md justify-center rounded-md px-inset-md ${option === selected ? 'bg-action-strong' : 'bg-neutral-subtle'}`}
                onPress={() => Uniwind.setTheme(option)}
              >
                <Text className={`type-label-md ${option === selected ? 'fg-action-strong' : 'fg-neutral'}`}>
                  {option[0]?.toUpperCase() + option.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Section title="Background colors">
          <Swatches names={inGroup('color.bg')} />
        </Section>
        <Section title="Text colors">
          <Swatches names={inGroup('color.fg')} glyph="Aa" />
        </Section>
        <Section title="Border colors">
          <Swatches names={inGroup('color.border')} />
        </Section>
        <Section title="Icon colors">
          <Swatches names={inGroup('color.icon')} glyph="●" />
        </Section>

        <Section title="Type">
          {inGroup('type').map((name) => (
            <View key={name} className="gap-xs">
              <Text className={`fg-neutral ${classOf(name)}`}>Total balance 1,204.50</Text>
              <Label name={name} />
            </View>
          ))}
        </Section>

        <Section title="Gaps">
          {inGroup('space.gap').map((name) => (
            <View key={name} className="gap-xs">
              <View className={`flex-row ${classOf(name)}`}>
                <View className="size-icon-lg bg-action-strong" />
                <View className="size-icon-lg bg-action-strong" />
              </View>
              <Label name={name} />
            </View>
          ))}
        </Section>

        <Section title="Padding">
          {[...inGroup('space.inset'), ...inGroup('space.row')].map((name) => (
            <View key={name} className="items-start gap-xs">
              <View className={`bg-action-subtle ${classOf(name)}`}>
                <Text className="bg-neutral type-body-sm fg-neutral">Content</Text>
              </View>
              <Label name={name} />
            </View>
          ))}
        </Section>

        <Section title="Corners, strokes and shadows">
          <View className="flex-row flex-wrap gap-lg">
            {[...inGroup('radius'), ...inGroup('stroke').filter((name) => name !== 'stroke.gap'), ...inGroup('shadow')].map(
              (name) => (
                <View key={name} className="gap-sm">
                  <View className={`size-control-md border-neutral bg-neutral ${name.startsWith('stroke') ? '' : 'border-stroke-default'} ${classOf(name)}`} />
                  <Label name={name} />
                </View>
              ),
            )}
          </View>
        </Section>
      </View>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-md">
      <Text accessibilityRole="header" className="type-heading-md fg-neutral">
        {title}
      </Text>
      {children}
    </View>
  );
}

function Label({ name }: { name: TokenName }) {
  return (
    <View>
      <Text className="type-body-sm fg-neutral">{name}</Text>
      <Text className="type-code-md fg-neutral-subtle">{classOf(name)}</Text>
    </View>
  );
}

function Swatches({ names: group, glyph }: { names: TokenName[]; glyph?: string }) {
  return (
    <View className="flex-row flex-wrap gap-md">
      {group.map((name) => (
        <View key={name} className="flex-row items-center gap-sm">
          <Swatch name={name} glyph={glyph} />
          <Label name={name} />
        </View>
      ))}
    </View>
  );
}

function Swatch({ name, glyph }: { name: TokenName; glyph?: string }) {
  const className = classOf(name);
  if (!glyph) {
    const border = name.startsWith('color.border') ? 'border-stroke-strong' : 'border-stroke-default border-neutral-subtle';
    return <View className={`size-control-md rounded-md ${border} ${className}`} />;
  }
  // `strong` text and icons are white, so they need the fill they are meant for.
  const intent = name.split('.')[2];
  const fill = name.includes('.strong.') ? (intent === 'danger' ? 'bg-danger-strong' : 'bg-action-strong') : 'bg-neutral';
  return (
    <View className={`size-control-md items-center justify-center rounded-md border-stroke-default border-neutral-subtle ${fill}`}>
      <Text className={`type-label-md ${className}`}>{glyph}</Text>
    </View>
  );
}
