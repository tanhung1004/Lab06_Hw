import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['homework-1/api/tests/**/*.test.ts', 'homework-1/web/tests/**/*.test.ts', 'homework-2/tests/**/*.test.ts', 'homework-3/tests/unit/**/*.test.ts'],
    exclude: ['**/node_modules/**', '**/dist/**', '**/build/**']
  }
});
