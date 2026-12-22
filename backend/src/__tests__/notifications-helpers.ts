// Test helpers for 02-notifications-integrations service-level integration suites.
import { describe } from "vitest";
import type { DataSource } from "typeorm";
import { createDataSource } from "../config/data-source";
import { loadConfig } from "../config/env";

export const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL;
/** Integration suites need Postgres; without TEST_DATABASE_URL they are reported as skipped. */
export const describeDb = TEST_DATABASE_URL ? describe : describe.skip;

/** 32-byte test key for the integration secret box (BR-4). */
export const TEST_SECRET_KEY = Buffer.alloc(32, 42).toString("base64");

export async function notificationsTestDataSource(): Promise<DataSource> {
  const ds = createDataSource({ databaseUrl: TEST_DATABASE_URL, db: loadConfig().db });
  await ds.initialize();
  await ds.runMigrations();
  return ds;
}

export async function wipeNotifications(ds: DataSource): Promise<void> {
  await ds.query(`TRUNCATE notifications, channel_health, integration_configs`);
}
