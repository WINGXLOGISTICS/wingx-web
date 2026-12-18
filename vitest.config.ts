import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: [
      'apps-script/src/**/*.test.ts',
      'packages/**/*.test.ts',
      'scripts/**/*.test.ts',
      'studio/schemaTypes/**/*.test.ts',
      'web/src/**/*.test.ts',
    ],
  },
});
