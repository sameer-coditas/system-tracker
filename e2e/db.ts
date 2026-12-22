import pg from "pg";
import { seedFixtures, wipe, type FixtureUser } from "../backend/test-support/fixtures.mts";
import { DEFAULT_SEVERITY_LEVELS } from "./severity-defaults";

export const E2E_DB = process.env.E2E_DATABASE_URL ?? "postgres://localhost:5432/system_tracker_e2e";

/** Resets the e2e database to the test-cases.md §2 fixtures; every fixture user gets the fixture password. */
export async function resetDb() {
  const client = new pg.Client({ connectionString: E2E_DB });
  await client.connect();
  try {
    const q = (sql: string, params?: unknown[]) => client.query(sql, params as unknown[]).then((r) => r.rows);
    await wipe(q);
    for (const s of DEFAULT_SEVERITY_LEVELS) {
      await q(
        `UPDATE severity_definitions SET definition=$2, example=$3, paging_rule=$4, update_cadence=$5, postmortem_required=$6 WHERE level=$1`,
        [s.level, s.definition, s.example, s.pagingRule, s.updateCadence, s.postmortemRequired],
      );
    }
    const all: FixtureUser[] = ["priya", "alex", "sam", "mei", "ravi", "jordan"];
    return await seedFixtures(q, { passwordFor: all });
  } finally {
    await client.end();
  }
}
