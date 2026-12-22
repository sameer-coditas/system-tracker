import { In, type DataSource } from "typeorm";
import { isGlobalRole, type GlobalRole } from "../entities/roles";
import { Team } from "../entities/Team";
import { TeamMembership } from "../entities/TeamMembership";
import { User } from "../entities/User";
import { HttpError, notFound, validationError, type FieldErrors } from "./errors";
import { isEmail, isTimeZone, isUuid, trimmed } from "./validation";

export const MESSAGES = {
  name: "Enter a name",
  email: "Enter a full email address, for example name@example.com",
  emailTaken: "A user with this email already exists",
  timezone: "Choose a valid time zone",
  role: "Choose one global role: Admin, Responder or Viewer",
  teamIds: "Choose teams from the list",
} as const;

export interface UserInput {
  name: string;
  email: string;
  timezone: string;
  role: GlobalRole;
  teamIds?: string[];
}

export type ValidationResult<T> = { ok: true; value: T } | { ok: false; fields: FieldErrors };

/** Validates create (partial=false) or edit (partial=true) input. AC-02.1 / BR-1 / AC-03.1. */
export function validateUserInput(raw: unknown, { partial }: { partial: boolean }): ValidationResult<Partial<UserInput>> {
  const body = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const fields: FieldErrors = {};
  const value: Partial<UserInput> = {};
  const has = (k: string) => !partial || k in body;

  if (has("name")) {
    const name = trimmed(body.name);
    if (!name || name.length > 200) fields.name = MESSAGES.name;
    else value.name = name;
  }
  if (has("email")) {
    const email = trimmed(body.email)?.toLowerCase();
    if (!isEmail(email)) fields.email = MESSAGES.email;
    else value.email = email;
  }
  if (has("timezone")) {
    if (!isTimeZone(body.timezone)) fields.timezone = MESSAGES.timezone;
    else value.timezone = body.timezone as string;
  }
  if (has("role")) {
    if (!isGlobalRole(body.role)) fields.role = MESSAGES.role;
    else value.role = body.role;
  }
  if ("teamIds" in body && body.teamIds !== undefined) {
    if (!Array.isArray(body.teamIds) || !body.teamIds.every(isUuid)) fields.teamIds = MESSAGES.teamIds;
    else value.teamIds = [...new Set(body.teamIds as string[])];
  }
  return Object.keys(fields).length ? { ok: false, fields } : { ok: true, value };
}

export interface AdminUserDto {
  id: string;
  name: string;
  email: string;
  role: GlobalRole;
  timezone: string;
  active: boolean;
  teams: { id: string; name: string; isLead: boolean }[];
}

export class UserService {
  constructor(private readonly ds: DataSource) {}

  async list(): Promise<AdminUserDto[]> {
    const users = await this.ds.getRepository(User).find({ order: { name: "ASC" } });
    return this.toDtos(users);
  }

  async get(id: string): Promise<AdminUserDto> {
    const user = isUuid(id) ? await this.ds.getRepository(User).findOneBy({ id }) : null;
    if (!user) throw notFound();
    return (await this.toDtos([user]))[0];
  }

  async create(raw: unknown): Promise<AdminUserDto> {
    const r = validateUserInput(raw, { partial: false });
    if (!r.ok) throw validationError(r.fields);
    const input = r.value as UserInput;
    return this.ds.transaction(async (m) => {
      await this.assertEmailFree(m.getRepository(User), input.email);
      await this.assertTeamsExist(m.getRepository(Team), input.teamIds);
      const saved = await m.getRepository(User).save(
        m.getRepository(User).create({ name: input.name, email: input.email, timezone: input.timezone, role: input.role, active: true }),
      );
      if (input.teamIds?.length) {
        await m.getRepository(TeamMembership).insert(input.teamIds.map((teamId) => ({ teamId, userId: saved.id })));
      }
      return saved.id;
    }).then((id) => this.get(id));
  }

  async update(id: string, raw: unknown): Promise<AdminUserDto> {
    const r = validateUserInput(raw, { partial: true });
    if (!r.ok) throw validationError(r.fields);
    const { teamIds, ...patch } = r.value;
    await this.ds.transaction(async (m) => {
      const repo = m.getRepository(User);
      const user = isUuid(id) ? await repo.findOneBy({ id }) : null;
      if (!user) throw notFound();
      if (patch.email && patch.email !== user.email) await this.assertEmailFree(repo, patch.email, id);
      if (Object.keys(patch).length) await repo.update({ id }, patch);
      if (teamIds) {
        await this.assertTeamsExist(m.getRepository(Team), teamIds);
        await m.getRepository(TeamMembership).delete({ userId: id });
        if (teamIds.length) await m.getRepository(TeamMembership).insert(teamIds.map((teamId) => ({ teamId, userId: id })));
      }
    });
    return this.get(id);
  }

  /** AC-03.1: users are deactivated, never deleted. The next request of a deactivated user is refused (AC-02.5). */
  async deactivate(id: string): Promise<AdminUserDto> {
    const repo = this.ds.getRepository(User);
    const user = isUuid(id) ? await repo.findOneBy({ id }) : null;
    if (!user) throw notFound();
    await repo.update({ id }, { active: false });
    return this.get(id);
  }

  private async assertEmailFree(repo: ReturnType<DataSource["getRepository"]>, email: string, exceptId?: string) {
    const clash = await repo.createQueryBuilder("u").where("lower(u.email) = lower(:email)", { email }).getOne() as User | null;
    if (clash && clash.id !== exceptId) throw new HttpError(409, "Conflict", { email: MESSAGES.emailTaken });
  }

  private async assertTeamsExist(repo: ReturnType<DataSource["getRepository"]>, teamIds?: string[]) {
    if (!teamIds?.length) return;
    const found = await repo.countBy({ id: In(teamIds) });
    if (found !== teamIds.length) throw validationError({ teamIds: MESSAGES.teamIds });
  }

  private async toDtos(users: User[]): Promise<AdminUserDto[]> {
    if (!users.length) return [];
    const rows: { user_id: string; id: string; name: string; lead_id: string | null }[] = await this.ds.query(
      `SELECT m.user_id, t.id, t.name, t.lead_id FROM team_memberships m JOIN teams t ON t.id = m.team_id
       WHERE m.user_id = ANY($1) ORDER BY t.name`,
      [users.map((u) => u.id)],
    );
    return users.map((u) => ({
      id: u.id, name: u.name, email: u.email, role: u.role, timezone: u.timezone, active: u.active,
      teams: rows.filter((r) => r.user_id === u.id).map((r) => ({ id: r.id, name: r.name, isLead: r.lead_id === u.id })),
    }));
  }
}
