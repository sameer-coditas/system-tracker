import { describe, expect, it } from "vitest";
import { DEFAULT_SEVERITY_LEVELS } from "../severity-defaults";
import { toSeverityDto } from "../severity.service";
import { describeDb, testDataSource } from "../../__tests__/helpers";
import { SeedSeverityLevels1766361600001 } from "../../migrations/1766361600001-SeedSeverityLevels";

describe("Severity defaults", () => {
  it("TC-ADM-038 — default severity levels", () => {
    const dtos = DEFAULT_SEVERITY_LEVELS.map((d) => toSeverityDto(d));
    expect(dtos.map((d) => d.level)).toEqual(["SEV1", "SEV2", "SEV3", "SEV4"]);
    expect(dtos.map((d) => d.definition)).toEqual([
      "Critical: core service down or data loss/security breach affecting many customers",
      "Major: significant degradation or a key feature down for a subset of users",
      "Minor: limited impact, workaround exists",
      "Low: cosmetic or internal-only, no customer impact",
    ]);
    expect(dtos.map((d) => d.example)).toEqual([
      "Checkout unavailable for all users",
      "Payments failing in one region",
      "Report export slow",
      "Internal dashboard broken",
    ]);
    expect(dtos.map((d) => d.pagingRuleLabel)).toEqual([
      "Primary on-call immediately, all hours",
      "Primary on-call immediately, all hours",
      "Business hours",
      "No page",
    ]);
    expect(dtos.map((d) => d.updateCadenceMinutes)).toEqual([30, 60, null, null]);
    expect(dtos.map((d) => d.updateCadenceLabel)).toEqual(["Every 30 min", "Every 60 min", "On status change", "On status change"]);
    expect(dtos.map((d) => d.postmortemRequired)).toEqual([true, true, false, false]);
  });
});

describeDb("Severity seed (T-ADM-003)", () => {
  it("running the seed twice leaves exactly four levels", async () => {
    const ds = await testDataSource();
    const qr = ds.createQueryRunner();
    try {
      await new SeedSeverityLevels1766361600001().up(qr);
      await new SeedSeverityLevels1766361600001().up(qr);
    } finally {
      await qr.release();
    }
    const rows = await ds.query(`SELECT level FROM severity_definitions ORDER BY rank`);
    expect(rows.map((r: { level: string }) => r.level)).toEqual(["SEV1", "SEV2", "SEV3", "SEV4"]);
  });

  it("migrations re-run without change (T-ADM-002)", async () => {
    const ds = await testDataSource();
    const qr = ds.createQueryRunner();
    try {
      const { AccessAdministration1766361600000 } = await import("../../migrations/1766361600000-AccessAdministration");
      await new AccessAdministration1766361600000().up(qr);
    } finally {
      await qr.release();
    }
    expect(await ds.showMigrations()).toBe(false);
  });
});
