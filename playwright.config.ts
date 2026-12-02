import { defineConfig, devices } from '@playwright/test';

const browserChannel = process.env.CI ? undefined : 'chrome';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4321',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'desktop-1440',
      use: { ...devices['Desktop Chrome'], channel: browserChannel, viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'laptop-1024',
      use: { ...devices['Desktop Chrome'], channel: browserChannel, viewport: { width: 1024, height: 768 } },
    },
    {
      name: 'tablet-768',
      use: { ...devices['Desktop Chrome'], channel: browserChannel, viewport: { width: 768, height: 1024 } },
    },
    {
      name: 'mobile-390',
      use: { ...devices['Pixel 7'], channel: browserChannel, viewport: { width: 390, height: 844 } },
    },
    {
      name: 'mobile-375',
      use: { ...devices['Pixel 7'], channel: browserChannel, viewport: { width: 375, height: 812 } },
    },
  ],
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4321',
    url: 'http://127.0.0.1:4321',
    reuseExistingServer: !process.env.CI,
    timeout: 60000,
  },
});
