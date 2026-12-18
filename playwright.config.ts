import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

// Tests use their own databases next to the one in .env, and passwords made up for each run.
if (existsSync(".env")) process.loadEnvFile(".env");
const secret = () => randomBytes(24).toString("hex");
if (!process.env.TEST_DATABASE_URL) {
  const url = new URL(process.env.DATABASE_URL ?? "");
  url.pathname += "_test";
  process.env.TEST_DATABASE_URL = url.href;
}
process.env.TEST_ADMIN_EMAIL ??= "admin@example.test";
process.env.TEST_ADMIN_PASSWORD ??= secret();
process.env.TEST_SHOPPER_PASSWORD ??= secret();

const PORT = 3100;
export default defineConfig({
  testDir: "./tests", fullyParallel: true, workers: 3, timeout: 45_000, expect: { timeout: 10_000 },
  use: { baseURL: `http://localhost:${PORT}`, channel: "chrome", trace: { mode: "retain-on-failure", screenshots: false } }, // a picture of every frame would slow animated pages so much that tests time out
  webServer: [{ command: "node tests/stand-ins.mjs", port: 3101 }, {
    // The test database is rebuilt on every run. Run `npm run build` first.
    command: `node scripts/seed.mjs --reset && next start -p ${PORT}`, port: PORT, timeout: 90_000,
    env: {
      DATABASE_URL: process.env.TEST_DATABASE_URL, SESSION_SECRET: secret(),
      ADMIN_EMAIL: process.env.TEST_ADMIN_EMAIL, ADMIN_PASSWORD: process.env.TEST_ADMIN_PASSWORD,
      DEMO_PASSWORD_RESET: "on", GEMINI_API_KEY: "not-a-real-key", GEMINI_BASE_URL: "http://localhost:3101", GEOCODER_URL: "http://localhost:3101/reverse",
    },
  }],
});
