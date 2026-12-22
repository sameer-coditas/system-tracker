import { In, type DataSource } from "typeorm";
import { Team } from "../entities/Team";
import { TeamMembership } from "../entities/TeamMembership";
import { User } from "../entities/User";
import { HttpError, notFound, validationError, type FieldErrors } from "./errors";
import { isEmail, isUuid, trimmed } from "./validation";

export interface TeamDto {
  id: string;
  name: string;
  lead: { id: string; name: string } | null;
  slackChannel: string | null;
  emailList: string | null;
  members: { id: string; name: string }[];
}

/** Returns what a team owns (e.g. ["2 services"]); registered by 03-service-catalog and 06-people-oncall. */
export type TeamOwnershipCheck = (teamId: string) => Promise<string[]>;

const MESSAGES = {
  name: "Enter a team name",
  emailList: "Enter a full email address, for example team@example.com",
  leadId: "Choose a lead from the list of users",
  memberIds: "Choose members from the list of users",
};

interface TeamInput { name: string; leadId: string | null; slackChannel: string | null; emailList: string | null; memberIds: string[] }

function validate(raw: unknown, partial: boolean): Partial<TeamInput> {
  const body = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const fields: FieldErrors = {};
  const v: Partial<TeamInput> = {};
  const has = (k: string) => !partial || k in body;
  const optionalText = (k: "slackChannel" | "emailList", max: number) => {
    if (!(k in body)) return;
    const s = body[k] === null ? "" : trimmed(body[k]);
    if (s === undefined || s.length > max) fields[k] = k === "emailList" ? MESSAGES.emailList : "Enter at most 200 characters";
    else v[k] = s || null;
  };

  if (has("name")) {
    const name = trimmed(body.name);
    if (!name || name.length > 200) fields.name = MESSAGES.name;
    else v.name = name;
  }
  if ("leadId" in body) {
    if (body.leadId === null || body.leadId === "") v.leadId = null;
    else if (!isUuid(body.leadId)) fields.leadId = MESSAGES.leadId;
    else v.leadId = body.leadId;
  }
  optionalText("slackChannel", 200);
  optionalText("emailList", 320);
  if (v.emailList && !isEmail(v.emailList)) fields.emailList = MESSAGES.emailList;
  if ("memberIds" in body) {
    if (!Array.isArray(body.memberIds) || !body.memberIds.every(isUuid)) fields.memberIds = MESSAGES.memberIds;
    else v.memberIds = [...new Set(body.memberIds as string[])];
  }
  if (Object.keys(fields).length) throw validationError(fields);
  return v;
}

export class TeamService {
  private ownershipChecks: TeamOwnershipCheck[] = [];
  constructor(private readonly ds: DataSource) {}

  /** Other modules (03 services, 06 rotas) register what a team owns. */
  registerOwnershipCheck(check: TeamOwnershipCheck): void {
    this.ownershipChecks.push(check);
  }

  async list(): Promise<TeamDto[]> {
    const teams = await this.ds.getRepository(Team).find({ order: { name: "ASC" } });
    return this.toDtos(teams);
  }

  async get(id: string): Promise<TeamDto> {
    const team = isUuid(id) ? await this.ds.getRepository(Team).findOneBy({ id }) : null;
    if (!team) throw notFound();
    return (await this.toDtos([team]))[0];
  }

  /** Team membership read interface for 03, 06, 08, 10 (Spec §7). */
  async membersOf(teamId: string): Promise<{ id: string; name: string; email: string }[]> {
    return this.ds.query(
      `SELECT u.id, u.name, u.email FROM team_memberships m JOIN users u ON u.id = m.user_id WHERE m.team_id = $1 ORDER BY u.name`,
      [teamId],
    );
  }

  async create(raw: unknown): Promise<TeamDto> {
    const input = validate(raw, false) as TeamInput;
    const id = await this.ds.transaction(async (m) => {
      await this.assertUsersExist(m.getRepository(User), input);
      const team = await m.getRepository(Team).save(m.getRepository(Team).create({
        name: input.name, leadId: input.leadId ?? null, slackChannel: input.slackChannel ?? null, emailList: input.emailList ?? null,
      }));
      if (input.memberIds?.length) await m.getRepository(TeamMembership).insert(input.memberIds.map((userId) => ({ teamId: team.id, userId })));
      return team.id;
    });
    return this.get(id);
  }

  async update(id: string, raw: unknown): Promise<TeamDto> {
    const { memberIds, ...patch } = validate(raw, true);
    await this.ds.transaction(async (m) => {
      const team = isUuid(id) ? await m.getRepository(Team).findOneBy({ id }) : null;
      if (!team) throw notFound();
      await this.assertUsersExist(m.getRepository(User), { leadId: patch.leadId, memberIds });
      if (Object.keys(patch).length) await m.getRepository(Team).update({ id }, patch);
      if (memberIds) {
        await m.getRepository(TeamMembership).delete({ teamId: id });
        if (memberIds.length) await m.getRepository(TeamMembership).insert(memberIds.map((userId) => ({ teamId: id, userId })));
      }
    });
    return this.get(id);
  }

  /** AC-03.2. Only a team that owns nothing can be deleted until OP-5 is decided (Plan §8, T-ADM-014 Blocked). */
  async delete(id: string): Promise<void> {
    const team = isUuid(id) ? await this.ds.getRepository(Team).findOneBy({ id }) : null;
    if (!team) throw notFound();
    const owned = (await Promise.all(this.ownershipChecks.map((c) => c(id)))).flat();
    if (owned.length) {
      throw new HttpError(409, `${team.name} owns ${owned.join(" and ")} and cannot be deleted.`);
    }
    await this.ds.getRepository(Team).delete({ id });
  }

  private async assertUsersExist(repo: ReturnType<DataSource["getRepository"]>, v: { leadId?: string | null; memberIds?: string[] }) {
    if (v.leadId && !(await repo.countBy({ id: v.leadId }))) throw validationError({ leadId: MESSAGES.leadId });
    if (v.memberIds?.length && (await repo.countBy({ id: In(v.memberIds) })) !== v.memberIds.length) {
      throw validationError({ memberIds: MESSAGES.memberIds });
    }
  }

  private async toDtos(teams: Team[]): Promise<TeamDto[]> {
    if (!teams.length) return [];
    const ids = teams.map((t) => t.id);
    const members: { team_id: string; id: string; name: string }[] = await this.ds.query(
      `SELECT m.team_id, u.id, u.name FROM team_memberships m JOIN users u ON u.id = m.user_id WHERE m.team_id = ANY($1) ORDER BY u.name`,
      [ids],
    );
    const leadIds = teams.map((t) => t.leadId).filter((x): x is string => !!x);
    const leads = leadIds.length ? await this.ds.getRepository(User).findBy({ id: In(leadIds) }) : [];
    return teams.map((t) => {
      const lead = leads.find((u) => u.id === t.leadId);
      return {
        id: t.id, name: t.name, slackChannel: t.slackChannel, emailList: t.emailList,
        lead: lead ? { id: lead.id, name: lead.name } : null,
        members: members.filter((m) => m.team_id === t.id).map((m) => ({ id: m.id, name: m.name })),
      };
    });
  }
}
