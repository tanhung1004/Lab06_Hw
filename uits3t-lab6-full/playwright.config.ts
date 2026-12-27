import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './homework-1/web/tests/e2e',
  fullyParallel: true,
  reporter: 'list',
  globalSetup: './playwright.global-setup.ts',
  use: {
    baseURL: 'http://127.0.0.1:5173',
    trace: 'retain-on-failure',
    ...devices['Desktop Chrome']
  }
});
