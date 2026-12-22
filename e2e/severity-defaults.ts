// Copy of requirement.md §7 defaults used to reset the e2e database (kept in sync with backend/src/services/severity-defaults.ts).
export const DEFAULT_SEVERITY_LEVELS = [
  { level: "SEV1", definition: "Critical: core service down or data loss/security breach affecting many customers", example: "Checkout unavailable for all users", pagingRule: "immediate_all_hours", updateCadence: "every_30_min", postmortemRequired: true },
  { level: "SEV2", definition: "Major: significant degradation or a key feature down for a subset of users", example: "Payments failing in one region", pagingRule: "immediate_all_hours", updateCadence: "every_60_min", postmortemRequired: true },
  { level: "SEV3", definition: "Minor: limited impact, workaround exists", example: "Report export slow", pagingRule: "business_hours", updateCadence: "on_status_change", postmortemRequired: false },
  { level: "SEV4", definition: "Low: cosmetic or internal-only, no customer impact", example: "Internal dashboard broken", pagingRule: "no_page", updateCadence: "on_status_change", postmortemRequired: false },
] as const;
