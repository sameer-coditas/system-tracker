import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * T-INT-002 (02-notifications-integrations): notifications, channel health, integration configuration. Idempotent.
 * The notifications table is also the delivery queue (BR-3): queued rows are claimed by the delivery worker.
 */
export class NotificationsIntegrations1766448000000 implements MigrationInterface {
  name = "NotificationsIntegrations1766448000000";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto`);
    await q.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        recipient_user_id uuid NULL REFERENCES users(id) ON DELETE CASCADE,
        recipient_slack_channel varchar(200) NULL,
        channel varchar(16) NOT NULL CONSTRAINT notifications_channel_check
          CHECK (channel IN ('in_app','email','slack_dm','slack_channel')),
        subject varchar(300) NOT NULL,
        body text NOT NULL,
        link varchar(2000) NULL,
        severity varchar(8) NULL CONSTRAINT notifications_severity_check CHECK (severity IN ('SEV1','SEV2','SEV3','SEV4')),
        related_incident_id varchar(64) NULL,
        delivery_state varchar(8) NOT NULL DEFAULT 'queued' CONSTRAINT notifications_state_check
          CHECK (delivery_state IN ('queued','sent','failed')),
        attempt_count integer NOT NULL DEFAULT 0,
        last_error text NULL,
        next_attempt_at timestamptz NOT NULL DEFAULT now(),
        read boolean NOT NULL DEFAULT false,
        created_at timestamptz NOT NULL DEFAULT now(),
        sent_at timestamptz NULL,
        CONSTRAINT notifications_recipient_check CHECK (
          (channel = 'slack_channel' AND recipient_slack_channel IS NOT NULL)
          OR (channel <> 'slack_channel' AND recipient_user_id IS NOT NULL)
        )
      )`);
    await q.query(`CREATE INDEX IF NOT EXISTS notifications_bell_idx ON notifications (recipient_user_id, read, created_at DESC) WHERE channel = 'in_app'`);
    await q.query(`CREATE INDEX IF NOT EXISTS notifications_incident_idx ON notifications (related_incident_id) WHERE related_incident_id IS NOT NULL`);
    await q.query(`CREATE INDEX IF NOT EXISTS notifications_queue_idx ON notifications (next_attempt_at) WHERE delivery_state = 'queued'`);

    await q.query(`
      CREATE TABLE IF NOT EXISTS channel_health (
        channel varchar(16) PRIMARY KEY CHECK (channel IN ('in_app','email','slack_dm','slack_channel')),
        state varchar(8) NOT NULL CHECK (state IN ('healthy','failing')),
        failing_since timestamptz NULL,
        last_error text NULL,
        updated_at timestamptz NOT NULL DEFAULT now()
      )`);

    await q.query(`
      CREATE TABLE IF NOT EXISTS integration_configs (
        kind varchar(16) PRIMARY KEY CHECK (kind IN ('email','slack','jira')),
        settings jsonb NOT NULL DEFAULT '{}'::jsonb,
        secret_encrypted text NULL,
        connected boolean NOT NULL DEFAULT false,
        updated_by uuid NULL REFERENCES users(id) ON DELETE SET NULL,
        updated_at timestamptz NOT NULL DEFAULT now()
      )`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE IF EXISTS integration_configs`);
    await q.query(`DROP TABLE IF EXISTS channel_health`);
    await q.query(`DROP TABLE IF EXISTS notifications`);
  }
}
