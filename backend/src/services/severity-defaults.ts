import type { PagingRule, SeverityLevel, UpdateCadence } from "../entities/SeverityDefinition";

export interface SeverityDefaults {
  level: SeverityLevel;
  rank: number;
  definition: string;
  example: string;
  pagingRule: PagingRule;
  updateCadence: UpdateCadence;
  postmortemRequired: boolean;
}

/** requirement.md §7 — default, configurable (AC-04.1). */
export const DEFAULT_SEVERITY_LEVELS: readonly SeverityDefaults[] = [
  {
    level: "SEV1", rank: 1,
    definition: "Critical: core service down or data loss/security breach affecting many customers",
    example: "Checkout unavailable for all users",
    pagingRule: "immediate_all_hours", updateCadence: "every_30_min", postmortemRequired: true,
  },
  {
    level: "SEV2", rank: 2,
    definition: "Major: significant degradation or a key feature down for a subset of users",
    example: "Payments failing in one region",
    pagingRule: "immediate_all_hours", updateCadence: "every_60_min", postmortemRequired: true,
  },
  {
    level: "SEV3", rank: 3,
    definition: "Minor: limited impact, workaround exists",
    example: "Report export slow",
    pagingRule: "business_hours", updateCadence: "on_status_change", postmortemRequired: false,
  },
  {
    level: "SEV4", rank: 4,
    definition: "Low: cosmetic or internal-only, no customer impact",
    example: "Internal dashboard broken",
    pagingRule: "no_page", updateCadence: "on_status_change", postmortemRequired: false,
  },
];
