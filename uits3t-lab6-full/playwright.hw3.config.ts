import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './homework-3/tests/e2e',
  fullyParallel: true,
  reporter: 'list',
  globalSetup: './playwright.hw3.global-setup.ts',
  use: { baseURL: 'http://127.0.0.1:5174', trace: 'retain-on-failure', ...devices['Desktop Chrome'] },
});
