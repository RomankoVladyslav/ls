import { defineConfig, devices } from "@playwright/test";
import { env } from "./config/env";

export default defineConfig({
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [
    ["list"],
    ["html", { open: "never" }],
    ...(process.env.CI ? [["junit", { outputFile: "reports/playwright-junit.xml" }] as const] : []),
  ],

  use: {
    testIdAttribute: "data-test",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },

  projects: [
    {
      name: "setup",
      testDir: "./tests/setup",
      testMatch: /.*\.setup\.ts/,
      use: { baseURL: env.UI_BASE_URL },
    },
    {
      name: "ui",
      testDir: "./tests/ui",
      dependencies: ["setup"],
      use: {
        ...devices["Desktop Chrome"],
        baseURL: env.UI_BASE_URL,
      },
    },
    {
      name: "api",
      testDir: "./tests/api",
      use: {
        baseURL: env.API_BASE_URL,
        extraHTTPHeaders: { "Content-Type": "application/json; charset=UTF-8" },
      },
    },
  ],
});
