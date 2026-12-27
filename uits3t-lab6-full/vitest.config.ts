import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['homework-1/api/tests/**/*.test.ts'],
    exclude: ['**/node_modules/**', '**/dist/**', '**/build/**']
  }
});
