import { defineConfig, devices } from "@playwright/test";

// Browser E2E for module 01 (and later modules): headless Chromium against the real stack —
// test SSO provider (mock IdP, :4000), backend API (:3000, dedicated e2e database) and the Vite app (:5173).
const E2E_DB = process.env.E2E_DATABASE_URL ?? "postgres://localhost:5432/system_tracker_e2e";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"], ["json", { outputFile: ".module-builder/e2e.json" }], ["html", { open: "never", outputFolder: ".module-builder/e2e-report" }]],
  globalSetup: "./e2e/global-setup.ts",
  use: {
    baseURL: "http://localhost:5173",
    headless: true,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], channel: undefined } }],
  webServer: [
    {
      command: "node backend/test-support/mock-idp.mts",
      url: "http://localhost:4000/.well-known/openid-configuration",
      env: { MOCK_IDP_PORT: "4000" },
      reuseExistingServer: false,
    },
    {
      command: "npm run build --workspace backend && node backend/dist/index.js",
      url: "http://localhost:3000/api/auth/config",
      env: {
        PORT: "3000",
        DATABASE_URL: E2E_DB,
        APP_ORIGIN: "http://localhost:5173",
        ENFORCE_HTTPS: "false",
        SESSION_SECRET: "e2e-session-secret-0123456789abcdef",
        PASSWORD_FALLBACK_ENABLED: "true",
        SSO_PROTOCOL: "oidc",
        OIDC_ISSUER: "http://localhost:4000",
        OIDC_CLIENT_ID: "system-tracker",
        OIDC_CLIENT_SECRET: "test-secret",
        OIDC_ALLOW_INSECURE: "true",
      },
      timeout: 120_000,
      reuseExistingServer: false,
    },
    {
      command: "npm run dev --workspace frontend -- --port 5173 --strictPort",
      url: "http://localhost:5173",
      timeout: 120_000,
      reuseExistingServer: false,
    },
  ],
});
