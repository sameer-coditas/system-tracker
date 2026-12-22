import type { MigrationInterface, QueryRunner } from "typeorm";

/** T-ADM-002: users, teams, team memberships, severity definitions, password credentials, sessions. Idempotent. */
export class AccessAdministration1766361600000 implements MigrationInterface {
  name = "AccessAdministration1766361600000";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto`);
    await q.query(`
      CREATE TABLE IF NOT EXISTS users (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name varchar(200) NOT NULL,
        email varchar(320) NOT NULL,
        timezone varchar(64) NOT NULL,
        global_role varchar(16) NOT NULL CONSTRAINT users_global_role_check CHECK (global_role IN ('admin','responder','viewer')),
        active boolean NOT NULL DEFAULT true,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )`);
    await q.query(`CREATE UNIQUE INDEX IF NOT EXISTS users_email_uq ON users (lower(email))`);
    await q.query(`CREATE INDEX IF NOT EXISTS users_global_role_idx ON users (global_role)`);

    await q.query(`
      CREATE TABLE IF NOT EXISTS teams (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name varchar(200) NOT NULL,
        lead_id uuid NULL REFERENCES users(id) ON DELETE SET NULL,
        slack_channel varchar(200) NULL,
        email_list varchar(320) NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )`);
    await q.query(`CREATE INDEX IF NOT EXISTS teams_name_idx ON teams (name)`);

    await q.query(`
      CREATE TABLE IF NOT EXISTS team_memberships (
        team_id uuid NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
        user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        PRIMARY KEY (team_id, user_id)
      )`);
    await q.query(`CREATE INDEX IF NOT EXISTS team_memberships_user_idx ON team_memberships (user_id)`);

    await q.query(`
      CREATE TABLE IF NOT EXISTS severity_definitions (
        level varchar(8) PRIMARY KEY CHECK (level IN ('SEV1','SEV2','SEV3','SEV4')),
        rank smallint NOT NULL,
        definition text NOT NULL,
        example text NOT NULL,
        paging_rule varchar(32) NOT NULL CHECK (paging_rule IN ('immediate_all_hours','business_hours','no_page')),
        update_cadence varchar(32) NOT NULL CHECK (update_cadence IN ('every_30_min','every_60_min','on_status_change')),
        postmortem_required boolean NOT NULL,
        updated_at timestamptz NOT NULL DEFAULT now()
      )`);

    await q.query(`
      CREATE TABLE IF NOT EXISTS password_credentials (
        user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        password_hash text NOT NULL
      )`);

    await q.query(`
      CREATE TABLE IF NOT EXISTS sessions (
        token_hash varchar(64) PRIMARY KEY,
        user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at timestamptz NOT NULL DEFAULT now(),
        expires_at timestamptz NOT NULL
      )`);
    await q.query(`CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions (user_id)`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE IF EXISTS sessions`);
    await q.query(`DROP TABLE IF EXISTS password_credentials`);
    await q.query(`DROP TABLE IF EXISTS severity_definitions`);
    await q.query(`DROP TABLE IF EXISTS team_memberships`);
    await q.query(`DROP TABLE IF EXISTS teams`);
    await q.query(`DROP TABLE IF EXISTS users`);
  }
}
