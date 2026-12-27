import storybook from 'eslint-plugin-storybook';
import parser from '@typescript-eslint/parser';
import ds from './checks/eslint-rules.mjs';

export default [
  { ignores: ['**/node_modules', '**/dist', '**/storybook-static', '**/.expo', 'packages/tokens', 'checks', '**/*.d.ts'] },
  {
    files: ['apps/**/*.{ts,tsx,js,jsx}', 'packages/**/*.{ts,tsx,js,jsx}'],
    languageOptions: { parser, parserOptions: { ecmaFeatures: { jsx: true } } },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    plugins: { ds },
    rules: {
      'ds/known-classes': 'error',
      'ds/no-raw-values': 'error',
      'ds/no-core-tokens': 'error',
      'ds/strong-on-strong': 'error',
    },
  },
  {
    // Documents the tokens, so it has to show primitives and raw values. Its classes are still checked.
    files: ['apps/playground/TokenPage.tsx'],
    rules: { 'ds/no-raw-values': 'off', 'ds/no-core-tokens': 'off' },
  },
  {
    // The examples that Storybook's installer adds. They are not part of the system.
    files: ['apps/storybook/stories/{Button,Header,Page}*'],
    rules: { 'ds/known-classes': 'off', 'ds/no-raw-values': 'off', 'ds/no-core-tokens': 'off', 'ds/strong-on-strong': 'off' },
  },
  // https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
  ...storybook.configs['flat/recommended'],
];
