import { Column, Entity, PrimaryColumn, UpdateDateColumn } from "typeorm";
import type { NotificationChannel } from "../services/notifications/channels";

/** Per-channel delivery health, derived from recent delivery results (AC-02.5, NFR-11). */
@Entity({ name: "channel_health" })
export class ChannelHealth {
  @PrimaryColumn({ type: "varchar", length: 16 })
  channel: NotificationChannel;

  @Column({ type: "varchar", length: 8 })
  state: "healthy" | "failing";

  @Column({ name: "failing_since", type: "timestamptz", nullable: true })
  failingSince: Date | null;

  @Column({ name: "last_error", type: "text", nullable: true })
  lastError: string | null;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt: Date;
}
