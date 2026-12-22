import "reflect-metadata";
import { DataSource } from "typeorm";
import { entities } from "../entities";
import { AccessAdministration1766361600000 } from "../migrations/1766361600000-AccessAdministration";
import { SeedSeverityLevels1766361600001 } from "../migrations/1766361600001-SeedSeverityLevels";
import type { AppConfig } from "./env";

export const migrations = [AccessAdministration1766361600000, SeedSeverityLevels1766361600001];

export function createDataSource(cfg: Pick<AppConfig, "databaseUrl" | "db">): DataSource {
  return new DataSource({
    type: "postgres",
    ...(cfg.databaseUrl
      ? { url: cfg.databaseUrl }
      : { host: cfg.db.host, port: cfg.db.port, username: cfg.db.username, password: cfg.db.password, database: cfg.db.database }),
    entities,
    migrations,
    synchronize: false,
    migrationsRun: false,
    logging: false,
  });
}
