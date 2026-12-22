import type { MigrationInterface, QueryRunner } from "typeorm";
import { DEFAULT_SEVERITY_LEVELS } from "../services/severity-defaults";

/** T-ADM-003: seed the four default levels of requirement.md §7, only if no levels exist. */
export class SeedSeverityLevels1766361600001 implements MigrationInterface {
  name = "SeedSeverityLevels1766361600001";

  async up(q: QueryRunner): Promise<void> {
    const [{ count }] = await q.query(`SELECT count(*)::int AS count FROM severity_definitions`);
    if (count > 0) return;
    for (const s of DEFAULT_SEVERITY_LEVELS) {
      await q.query(
        `INSERT INTO severity_definitions (level, rank, definition, example, paging_rule, update_cadence, postmortem_required)
         VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (level) DO NOTHING`,
        [s.level, s.rank, s.definition, s.example, s.pagingRule, s.updateCadence, s.postmortemRequired],
      );
    }
  }

  async down(): Promise<void> {
    // Seed data is left in place; the table itself is dropped by the schema migration's down().
  }
}
