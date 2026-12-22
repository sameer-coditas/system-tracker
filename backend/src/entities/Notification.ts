import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from "typeorm";
import type { NotificationChannel } from "../services/notifications/channels";

export type DeliveryState = "queued" | "sent" | "failed";

/** A record of one delivery: one recipient on one channel (02 Plan §4.1, AC-02.1). Also the queue entry (BR-3). */
@Entity({ name: "notifications" })
export class Notification {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Index()
  @Column({ name: "recipient_user_id", type: "uuid", nullable: true })
  recipientUserId: string | null;

  @Column({ name: "recipient_slack_channel", type: "varchar", length: 200, nullable: true })
  recipientSlackChannel: string | null;

  @Column({ type: "varchar", length: 16 })
  channel: NotificationChannel;

  @Column({ type: "varchar", length: 300 })
  subject: string;

  @Column({ type: "text" })
  body: string;

  @Column({ type: "varchar", length: 2000, nullable: true })
  link: string | null;

  @Column({ type: "varchar", length: 8, nullable: true })
  severity: string | null;

  /** STUB (04-incident-management): plain reference until the incident table exists; used by the purge hook (AC-02.7). */
  @Column({ name: "related_incident_id", type: "varchar", length: 64, nullable: true })
  relatedIncidentId: string | null;

  @Column({ name: "delivery_state", type: "varchar", length: 8, default: "queued" })
  deliveryState: DeliveryState;

  @Column({ name: "attempt_count", type: "integer", default: 0 })
  attemptCount: number;

  @Column({ name: "last_error", type: "text", nullable: true })
  lastError: string | null;

  @Column({ name: "next_attempt_at", type: "timestamptz" })
  nextAttemptAt: Date;

  @Column({ type: "boolean", default: false })
  read: boolean;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;

  @Column({ name: "sent_at", type: "timestamptz", nullable: true })
  sentAt: Date | null;
}
