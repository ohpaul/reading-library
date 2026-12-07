import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL:
      process.env.TEST_BASE_URL || "http://127.0.0.1:4179/reading-library/",
    trace: "on",
    screenshot: "only-on-failure",
    launchOptions: process.env.HEADLESS_SHELL
      ? { executablePath: process.env.HEADLESS_SHELL }
      : {},
  },
  webServer: process.env.TEST_BASE_URL
    ? undefined
    : {
        command: "node scripts/serve.mjs --port 4179",
        url: "http://127.0.0.1:4179/reading-library/",
        reuseExistingServer: false,
      },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 1000 } } },
    {
      name: "mobile",
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});
