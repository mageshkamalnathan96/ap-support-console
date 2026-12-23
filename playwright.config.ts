import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  use: {
    baseURL: "http://localhost:3001", trace: "retain-on-failure",
    // Optional: point at a locally installed Chrome instead of the Playwright download.
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
  reporter: [["list"], ["junit", { outputFile: "test-results/junit.xml" }]],
  webServer: { command: "npm run build && npm start", url: "http://localhost:3001/api/summary", reuseExistingServer: !process.env.CI },
});
