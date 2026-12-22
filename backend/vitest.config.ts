import { existsSync } from "node:fs";
import { defineConfig } from "vitest/config";

// Local, untracked test settings (e.g. TEST_DATABASE_URL) — see .env.example.
if (existsSync(".env.test")) process.loadEnvFile(".env.test");

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/__tests__/**/*.test.ts"],
    // Integration suites share one Postgres test database.
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 30_000,
  },
});
