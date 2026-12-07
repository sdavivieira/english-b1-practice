import { defineConfig, devices } from '@playwright/test';
const offline = process.env.B1_OFFLINE_TEST === '1';
const browserChannel =
  process.env.CI || process.env.PLAYWRIGHT_BROWSERS_PATH ? undefined : 'msedge';
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  workers: 2,
  reporter: 'list',
  use: {
    baseURL: offline ? 'http://b1.test' : 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], channel: browserChannel },
    },
    {
      name: 'mobile',
      use: {
        ...devices['iPhone 13'],
        defaultBrowserType: 'chromium',
        channel: browserChannel,
      },
    },
  ],
  webServer: offline
    ? undefined
    : {
        command: process.env.CI
          ? 'npm run preview -- --port 4173 --strictPort'
          : 'npm run dev -- --port 4173 --strictPort',
        url: 'http://127.0.0.1:4173',
        reuseExistingServer: !process.env.CI,
      },
});
