import { Column, Entity, PrimaryColumn, UpdateDateColumn } from "typeorm";

export type IntegrationKind = "email" | "slack" | "jira";

/** Admin-managed integration settings; the secret is stored encrypted (BR-4) and never returned by a read API. */
@Entity({ name: "integration_configs" })
export class IntegrationConfig {
  @PrimaryColumn({ type: "varchar", length: 16 })
  kind: IntegrationKind;

  @Column({ type: "jsonb", default: {} })
  settings: Record<string, unknown>;

  @Column({ name: "secret_encrypted", type: "text", nullable: true })
  secretEncrypted: string | null;

  @Column({ type: "boolean", default: false })
  connected: boolean;

  @Column({ name: "updated_by", type: "uuid", nullable: true })
  updatedBy: string | null;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt: Date;
}
