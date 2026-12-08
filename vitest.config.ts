import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/coverage/**',
      '**/.git/**',
      '**/e2e/**',
      '**/test-results/**',
      '**/playwright-report/**',
    ],
  },
});
