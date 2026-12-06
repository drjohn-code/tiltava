import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import jsxA11y from 'eslint-plugin-jsx-a11y';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // eslint-config-next registers the jsx-a11y plugin with only a few rules on.
  // Turn on its full recommended set (WCAG 2.2 AA is an acceptance criterion).
  {
    files: ['**/*.{ts,tsx}'],
    rules: { ...jsxA11y.flatConfigs.recommended.rules },
  },
  // CommonJS config files (Lighthouse CI) use require() by definition.
  {
    files: ['**/*.cjs'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  globalIgnores([
    '.next/**',
    'out/**',
    'next-env.d.ts',
    '.content-collections/**',
    'playwright-report/**',
    'test-results/**',
    '.lighthouseci/**',
    'coverage/**',
  ]),
]);
