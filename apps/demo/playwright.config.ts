import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 2 : 0,
  workers: process.env['CI'] ? 1 : undefined,
  reporter: 'html',
  use: {
    // With the trailing slash, relative paths stay under the app's base href.
    baseURL: 'http://localhost:4201/webcomponents/',
    trace: 'on-first-retry',
  },
  timeout: 45000,

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], channel: 'chromium' },
    }
  ],

  webServer: {
    command: 'npx nx serve demo --port 4201 --host localhost',
    url: 'http://localhost:4201/webcomponents/',
    reuseExistingServer: !process.env['CI'],
    timeout: 120 * 1000,
    stdout: 'pipe',
    stderr: 'pipe',
  },
});
