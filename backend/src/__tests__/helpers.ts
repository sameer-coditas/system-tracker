import { describe } from "vitest";
import type { Express } from "express";
import type { DataSource } from "typeorm";
import { createApp, type AppContext } from "../app";
import { loadConfig, type AppConfig } from "../config/env";
import { createDataSource } from "../config/data-source";
import { DEFAULT_SEVERITY_LEVELS } from "../services/severity-defaults";
import { SESSION_COOKIE } from "../services/session.service";
import { seedFixtures, wipe, USERS, type FixtureUser, type SeededIds } from "../../test-support/fixtures.mts";

export const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL;
/** Integration suites need Postgres; without TEST_DATABASE_URL they are reported as skipped. */
export const describeDb = TEST_DATABASE_URL ? describe : describe.skip;

export function testConfig(overrides: Partial<AppConfig> = {}): AppConfig {
  const base = loadConfig({
    DATABASE_URL: TEST_DATABASE_URL,
    APP_ORIGIN: "http://localhost:5173",
    ENFORCE_HTTPS: "false",
    SESSION_SECRET: "test-session-secret-0123456789abcdef",
    PASSWORD_FALLBACK_ENABLED: "true",
  } as NodeJS.ProcessEnv);
  return { ...base, ...overrides, sso: { ...base.sso, ...(overrides.sso ?? {}) } };
}

let shared: DataSource | undefined;
export async function testDataSource(): Promise<DataSource> {
  if (shared?.isInitialized) return shared;
  shared = createDataSource({ databaseUrl: TEST_DATABASE_URL, db: loadConfig().db });
  await shared.initialize();
  await shared.runMigrations();
  return shared;
}

export async function resetSeverityLevels(ds: DataSource): Promise<void> {
  for (const s of DEFAULT_SEVERITY_LEVELS) {
    await ds.query(
      `UPDATE severity_definitions SET definition=$2, example=$3, paging_rule=$4, update_cadence=$5, postmortem_required=$6 WHERE level=$1`,
      [s.level, s.definition, s.example, s.pagingRule, s.updateCadence, s.postmortemRequired],
    );
  }
}

export interface TestEnv extends AppContext {
  app: Express;
  ds: DataSource;
  ids: SeededIds;
  /** Cookie header value for a fixture user's fresh session. */
  cookieFor(who: FixtureUser): Promise<string>;
}

export async function setupTestEnv(overrides: Partial<AppConfig> = {}, seed: { passwordFor?: FixtureUser[] } = { passwordFor: ["sam"] }): Promise<TestEnv> {
  const ds = await testDataSource();
  await wipe((sql, p) => ds.query(sql, p as any[]));
  await resetSeverityLevels(ds);
  const ids = await seedFixtures((sql, p) => ds.query(sql, p as any[]), seed);
  const ctx = await createApp({ config: testConfig(overrides), dataSource: ds });
  return {
    ...ctx,
    ds,
    ids,
    async cookieFor(who) {
      const token = await ctx.services.sessions.create(ids.users[who]);
      return `${SESSION_COOKIE}=${token}`;
    },
  };
}

export { USERS };
