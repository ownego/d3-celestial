import { defineConfig, devices } from '@playwright/test';

// Browser parity check (npm run parity): old d3-celestial build vs createStarMap.
// Browser zone fixed to UTC and pixel ratio 1, so neither the old build's browser-zone/DST
// handling nor the screen density shows up in the images.
export default defineConfig({
  testDir: 'test/parity',
  testMatch: '*.spec.ts',
  workers: 1,
  fullyParallel: false,
  reporter: 'list',
  timeout: 60_000,
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://localhost:5179',
    timezoneId: 'UTC',
    deviceScaleFactor: 1,
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
  webServer: {
    command: 'npx vite --port 5179 --strictPort',
    url: 'http://localhost:5179/test/parity/page.html',
    reuseExistingServer: false,
  },
});
