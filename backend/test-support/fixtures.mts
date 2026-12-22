// Fixtures from modules/01-access-administration/test-cases.md §2, written with plain SQL so the
// same data seeds the integration-test database and the dev/E2E database.
import { randomBytes, scryptSync } from "node:crypto";

export type Query = (sql: string, params?: unknown[]) => Promise<any>;

export const IST = "Asia/Kolkata";
export const FIXTURE_PASSWORD = "Correct-Horse-7";

export const USERS = {
  priya: { name: "Priya Nair", email: "priya.nair@example.com", role: "admin" },
  alex: { name: "Alex Chen", email: "alex.chen@example.com", role: "responder" },
  sam: { name: "Sam Ortiz", email: "sam.ortiz@example.com", role: "responder" },
  mei: { name: "Mei Tanaka", email: "mei.tanaka@example.com", role: "responder" },
  ravi: { name: "Ravi Kumar", email: "ravi.kumar@example.com", role: "responder" },
  jordan: { name: "Jordan Lee", email: "jordan.lee@example.com", role: "viewer" },
} as const;
export type FixtureUser = keyof typeof USERS;

export const TEAMS = {
  payments: { name: "Payments", lead: "mei", members: ["mei", "alex"], slack: "#team-payments", email: "payments@example.com" },
  platform: { name: "Platform", lead: "ravi", members: ["ravi", "sam"], slack: "#team-platform", email: "platform@example.com" },
  web: { name: "Web", lead: "sam", members: ["sam"], slack: "#team-web", email: "web@example.com" },
} as const;
export type FixtureTeam = keyof typeof TEAMS;

/** Same format as backend/src/services/auth/password.ts: scrypt$N$r$p$salt$hash (base64url). */
export function hashPassword(password: string): string {
  const N = 16384, r = 8, p = 1;
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 32, { N, r, p });
  return ["scrypt", N, r, p, salt.toString("base64url"), hash.toString("base64url")].join("$");
}

export interface SeededIds { users: Record<FixtureUser, string>; teams: Record<FixtureTeam, string> }

/** Wipes module-01 data (keeps severity definitions, which are reset to the defaults by the caller if needed). */
export async function wipe(query: Query): Promise<void> {
  await query(`TRUNCATE sessions, password_credentials, team_memberships, teams, users RESTART IDENTITY CASCADE`);
}

export async function seedFixtures(query: Query, opts: { passwordFor?: FixtureUser[] } = {}): Promise<SeededIds> {
  const users = {} as Record<FixtureUser, string>;
  for (const [key, u] of Object.entries(USERS) as [FixtureUser, (typeof USERS)[FixtureUser]][]) {
    const rows = await query(
      `INSERT INTO users (name, email, timezone, global_role, active) VALUES ($1,$2,$3,$4,true)
       ON CONFLICT ((lower(email))) DO UPDATE SET name = EXCLUDED.name RETURNING id`,
      [u.name, u.email, IST, u.role],
    );
    users[key] = rows[0].id;
  }
  const teams = {} as Record<FixtureTeam, string>;
  for (const [key, t] of Object.entries(TEAMS) as [FixtureTeam, (typeof TEAMS)[FixtureTeam]][]) {
    const existing = await query(`SELECT id FROM teams WHERE name = $1`, [t.name]);
    const id = existing[0]?.id ?? (await query(
      `INSERT INTO teams (name, lead_id, slack_channel, email_list) VALUES ($1,$2,$3,$4) RETURNING id`,
      [t.name, users[t.lead], t.slack, t.email],
    ))[0].id;
    teams[key] = id;
    for (const m of t.members) {
      await query(`INSERT INTO team_memberships (team_id, user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`, [id, users[m]]);
    }
  }
  for (const who of opts.passwordFor ?? []) {
    await query(
      `INSERT INTO password_credentials (user_id, password_hash) VALUES ($1,$2)
       ON CONFLICT (user_id) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
      [users[who], hashPassword(FIXTURE_PASSWORD)],
    );
  }
  return { users, teams };
}

export async function resetSeverityDefaults(query: Query): Promise<void> {
  await query(`DELETE FROM severity_definitions`);
}
