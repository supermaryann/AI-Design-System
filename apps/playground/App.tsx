import './global.css';

import { Geist_400Regular } from '@expo-google-fonts/geist/400Regular';
import { Geist_500Medium } from '@expo-google-fonts/geist/500Medium';
import { Geist_600SemiBold } from '@expo-google-fonts/geist/600SemiBold';
import { GeistMono_400Regular } from '@expo-google-fonts/geist-mono/400Regular';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useUniwind } from 'uniwind';

import { TokenPage } from './TokenPage';

export default function App() {
  const [fontsReady] = useFonts({
    Geist_400Regular,
    Geist_500Medium,
    Geist_600SemiBold,
    GeistMono_400Regular,
  });
  const { theme } = useUniwind();

  if (!fontsReady) return null;

  return (
    <>
      <TokenPage />
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
    </>
  );
}

export const rawColor = '#FF0000';
