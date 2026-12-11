import { defineConfig, devices } from '@playwright/test';

// Alternative config without automatic server startup
// Use this if you want to manually start the server first
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 2 : 0,
  workers: process.env['CI'] ? 1 : undefined,
  reporter: 'html',
  use: {
    // With the trailing slash, relative paths stay under the app's base href.
    baseURL: 'http://localhost:4200/webcomponents/',
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], channel: 'chromium' },
    },
  ],

  // No webServer - expects you to start the server manually
});
