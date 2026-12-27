import { defineMain } from '@storybook/react-native-web-vite/node';
import tailwindcss from '@tailwindcss/vite';
import { uniwind } from 'uniwind/vite';
import { mergeConfig } from 'vite';

export default defineMain({
  "stories": [
    "../stories/**/*.mdx",
    "../stories/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    "@storybook/addon-onboarding",
    "@storybook/addon-themes"
  ],
  "framework": "@storybook/react-native-web-vite",
  core: { disableTelemetry: true },
  // The same class setup as the playground, through Vite instead of Metro.
  viteFinal: (config) =>
    mergeConfig(config, {
      plugins: [tailwindcss(), uniwind({ cssEntryFile: './global.css', dtsFile: './uniwind-types.d.ts' })],
      // react-native-svg asks for React Native's image registry. On web, React Native Web has its own.
      resolve: { alias: { '@react-native/assets-registry/registry': 'react-native-web/dist/modules/AssetRegistry' } },
      // It also bundles a module that only exists on Android. Without this, the dev server fails on it.
      optimizeDeps: {
        rolldownOptions: {
          plugins: [
            {
              name: 'svg-without-native-modules',
              resolveId: (source: string) => (source.endsWith('/fabric/NativeSvgSoundModule') ? '\0no-native-module' : null),
              load: (id: string) => (id === '\0no-native-module' ? 'export default null;' : null),
            },
          ],
        },
      },
    }),
});
