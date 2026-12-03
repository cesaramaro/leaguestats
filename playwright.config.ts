import { defineConfig, devices } from "@playwright/test";

const MOCK_PORT = process.env.MOCK_PORT ?? "4010";
const MOCK = `http://127.0.0.1:${MOCK_PORT}`;

/**
 * Smoke tests against a production build (run `npm run build` first). Riot's API and Data
 * Dragon's data files are replaced by e2e/mock-riot.mjs, so no API key is needed.
 */
export default defineConfig({
  testDir: "./e2e",
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://127.0.0.1:3100",
    trace: "retain-on-failure",
    // Lets a machine with a preinstalled Chromium use it instead of downloading one.
    launchOptions: process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: [
    {
      // The mock imports a TypeScript file, which Node reads as an ES module; that's expected, not a warning.
      command: "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON e2e/mock-riot.mjs",
      url: `${MOCK}/api/versions.json`,
      reuseExistingServer: !process.env.CI,
      env: { MOCK_PORT },
    },
    {
      command: "npx next start -p 3100 -H 127.0.0.1",
      url: "http://127.0.0.1:3100",
      reuseExistingServer: !process.env.CI,
      env: { RIOT_API_KEY: "e2e", RIOT_API_ORIGIN: MOCK, DDRAGON_ORIGIN: MOCK, DESIGN_PREVIEW: "1" },
    },
  ],
});
