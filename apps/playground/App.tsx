import './global.css';

import { Geist_400Regular } from '@expo-google-fonts/geist/400Regular';
import { Geist_500Medium } from '@expo-google-fonts/geist/500Medium';
import { Geist_600SemiBold } from '@expo-google-fonts/geist/600SemiBold';
import { GeistMono_400Regular } from '@expo-google-fonts/geist-mono/400Regular';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useUniwind } from 'uniwind';

import { ComponentPage } from './ComponentPage';
import { TokenPage } from './TokenPage';

const pages = { Tokens: TokenPage, Components: ComponentPage };
type PageName = keyof typeof pages;

export default function App() {
  const [fontsReady] = useFonts({
    Geist_400Regular,
    Geist_500Medium,
    Geist_600SemiBold,
    GeistMono_400Regular,
  });
  const { theme } = useUniwind();
  const [current, setCurrent] = useState<PageName>('Tokens');
  const Page = pages[current];

  if (!fontsReady) return null;

  return (
    <SafeAreaProvider>
      <View className="flex-1">
        <Page />
      </View>
      <View className="flex-row justify-center gap-sm border-t-stroke-default border-neutral-subtle bg-neutral p-inset-sm">
        {(Object.keys(pages) as PageName[]).map((name) => (
          <Pressable
            key={name}
            accessibilityRole="button"
            aria-pressed={name === current}
            className={`min-h-target-touch justify-center rounded-md px-inset-md ${name === current ? 'bg-action-strong' : 'bg-neutral-subtle'}`}
            onPress={() => setCurrent(name)}
          >
            <Text className={`type-label-md ${name === current ? 'fg-action-strong' : 'fg-neutral'}`}>{name}</Text>
          </Pressable>
        ))}
      </View>
      <View className="bg-neutral">
        <SafeAreaView edges={['bottom']} />
      </View>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
    </SafeAreaProvider>
  );
}
