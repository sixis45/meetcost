import { defineConfig, devices } from '@playwright/test';

// Browser checks for the built site. Run `npm run build` first, then `npm run test:browser`.
// They run on every pull request (.github/workflows/checks.yml).
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['github'], ['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4321',
    screenshot: 'only-on-failure',
  },
  projects: [
    // The narrowest phone in common use, with touch.
    { name: 'phone', use: { ...devices['Desktop Chrome'], viewport: { width: 320, height: 800 }, isMobile: true, hasTouch: true }, grepInvert: /@desktop/ },
    { name: 'tablet', use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1000 } }, grepInvert: /@desktop|@phone/ },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 1000 } }, grepInvert: /@phone/ },
  ],
  webServer: {
    command: 'npx astro preview --port 4321',
    url: 'http://localhost:4321',
    reuseExistingServer: !process.env.CI,
  },
});
