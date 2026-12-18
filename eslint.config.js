import js from '@eslint/js';
import nextPlugin from '@next/eslint-plugin-next';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      'design/**',
      'release/**',
      'apps-script/dist/**',
      'apps-script/dist-dashboard/**',
      'web/.next/**',
      'web/out/**',
      'web/next-env.d.ts',
      'studio/dist/**',
      'studio/.sanity/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { languageOptions: { globals: { ...globals.node, ...globals.browser } } },
  {
    files: ['web/**/*.{ts,tsx}'],
    plugins: { '@next/next': nextPlugin },
    settings: { next: { rootDir: 'web' } },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      // Trang tĩnh, ảnh không qua bộ tối ưu của Next.
      '@next/next/no-img-element': 'off',
    },
  },
);
