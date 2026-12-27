import { definePreview } from '@storybook/react-native-web-vite'
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import addonThemes, { DecoratorHelpers } from '@storybook/addon-themes';
import { View } from 'react-native';
import { ScopedTheme } from 'uniwind';
import '../fonts.css';
import '../global.css';

const { initializeThemeState, pluckThemeFromContext } = DecoratorHelpers;
const themes = { 'light and dark': ['light', 'dark'], light: ['light'], dark: ['dark'] } as const;
type ThemeChoice = keyof typeof themes;

// Side by side is best for looking. Tests need each element once, so they start in light.
const firstChoice: ThemeChoice = import.meta.env.MODE === 'test' ? 'light' : 'light and dark';
initializeThemeState(Object.keys(themes), firstChoice);

export default definePreview({
  addons: [addonA11y(), addonDocs(), addonThemes()],
  parameters: {
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
    // The frames below paint each theme's own page color.
    backgrounds: { disable: true },
    layout: 'fullscreen',
  },
  decorators: [
    (Story, context) => {
      const picked = (pluckThemeFromContext(context) || firstChoice) as ThemeChoice;
      return (
        <View className="medium:flex-row">
          {themes[picked].map((theme) => (
            <ScopedTheme key={theme} theme={theme}>
              <View className="gap-md bg-neutral p-inset-lg medium:flex-1">
                <Story />
              </View>
            </ScopedTheme>
          ))}
        </View>
      );
    },
  ],
});
