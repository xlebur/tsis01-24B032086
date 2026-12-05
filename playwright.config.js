// Playwright config. Local runs start PHP's built-in server on src/ (same files as htdocs).
// Set BASE_URL=https://omar-urazakov.site.je to run the same tests against the deployed site.
import { defineConfig, devices } from '@playwright/test';

const live = !!process.env.BASE_URL;
const baseURL = process.env.BASE_URL || 'http://127.0.0.1:8080';

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.js',
  timeout: 30_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  globalSetup: './tests/global-setup.js',
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: live
    ? undefined
    : {
        command: 'php -S 127.0.0.1:8080 -t src tests/router.php', // router: Range requests for video, like Apache
        port: 8080,
        reuseExistingServer: false,
        timeout: 20_000,
      },
});
