import { Column, Entity, PrimaryColumn, UpdateDateColumn } from "typeorm";

export const SEVERITY_LEVELS = ["SEV1", "SEV2", "SEV3", "SEV4"] as const;
export type SeverityLevel = (typeof SEVERITY_LEVELS)[number];

// ASSUMPTION (spec silent, KI-ADM-3): allowed paging rules and cadences are the values of requirement.md §7.
export const PAGING_RULES = {
  immediate_all_hours: "Primary on-call immediately, all hours",
  business_hours: "Business hours",
  no_page: "No page",
} as const;
export type PagingRule = keyof typeof PAGING_RULES;

export const UPDATE_CADENCES = {
  every_30_min: { label: "Every 30 min", minutes: 30 },
  every_60_min: { label: "Every 60 min", minutes: 60 },
  on_status_change: { label: "On status change", minutes: null },
} as const;
export type UpdateCadence = keyof typeof UPDATE_CADENCES;

@Entity({ name: "severity_definitions" })
export class SeverityDefinition {
  @PrimaryColumn({ type: "varchar", length: 8 })
  level: SeverityLevel;

  @Column({ type: "smallint" })
  rank: number;

  @Column({ type: "text" })
  definition: string;

  @Column({ type: "text" })
  example: string;

  @Column({ name: "paging_rule", type: "varchar", length: 32 })
  pagingRule: PagingRule;

  @Column({ name: "update_cadence", type: "varchar", length: 32 })
  updateCadence: UpdateCadence;

  @Column({ name: "postmortem_required", type: "boolean" })
  postmortemRequired: boolean;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt: Date;
}
