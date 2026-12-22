import type { DataSource } from "typeorm";
import {
  PAGING_RULES, SEVERITY_LEVELS, SeverityDefinition, UPDATE_CADENCES,
  type PagingRule, type SeverityLevel, type UpdateCadence,
} from "../entities/SeverityDefinition";
import { notFound, validationError, type FieldErrors } from "./errors";
import type { SeverityDefaults } from "./severity-defaults";
import { trimmed } from "./validation";

export interface SeverityDto {
  level: SeverityLevel;
  rank: number;
  definition: string;
  example: string;
  pagingRule: PagingRule;
  pagingRuleLabel: string;
  updateCadence: UpdateCadence;
  updateCadenceMinutes: number | null;
  updateCadenceLabel: string;
  postmortemRequired: boolean;
}

export function toSeverityDto(s: SeverityDefaults | SeverityDefinition): SeverityDto {
  return {
    level: s.level, rank: s.rank, definition: s.definition, example: s.example,
    pagingRule: s.pagingRule, pagingRuleLabel: PAGING_RULES[s.pagingRule],
    updateCadence: s.updateCadence, updateCadenceMinutes: UPDATE_CADENCES[s.updateCadence].minutes, updateCadenceLabel: UPDATE_CADENCES[s.updateCadence].label,
    postmortemRequired: s.postmortemRequired,
  };
}

/** Severity definitions: read for every signed-in user and for modules 04, 06, 07, 09; edit is Admin-only (AC-04.1–04.3). */
export class SeverityService {
  constructor(private readonly ds: DataSource) {}

  async list(): Promise<SeverityDto[]> {
    const rows = await this.ds.getRepository(SeverityDefinition).find({ order: { rank: "ASC" } });
    return rows.map(toSeverityDto);
  }

  /** Read interface for other modules: always reads the stored value, so Admin edits apply on the next read. */
  async get(level: string): Promise<SeverityDto> {
    if (!(SEVERITY_LEVELS as readonly string[]).includes(level)) throw notFound();
    const row = await this.ds.getRepository(SeverityDefinition).findOneBy({ level: level as SeverityLevel });
    if (!row) throw notFound();
    return toSeverityDto(row);
  }

  async update(level: string, raw: unknown): Promise<SeverityDto> {
    await this.get(level);
    const body = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    const fields: FieldErrors = {};
    const patch: Partial<SeverityDefinition> = {};
    if ("definition" in body) {
      const v = trimmed(body.definition);
      if (!v || v.length > 1000) fields.definition = "Enter a definition";
      else patch.definition = v;
    }
    if ("example" in body) {
      const v = trimmed(body.example);
      if (!v || v.length > 1000) fields.example = "Enter an example";
      else patch.example = v;
    }
    if ("pagingRule" in body) {
      if (typeof body.pagingRule !== "string" || !(body.pagingRule in PAGING_RULES)) fields.pagingRule = "Choose a paging rule from the list";
      else patch.pagingRule = body.pagingRule as PagingRule;
    }
    if ("updateCadence" in body) {
      if (typeof body.updateCadence !== "string" || !(body.updateCadence in UPDATE_CADENCES)) fields.updateCadence = "Choose an update cadence from the list";
      else patch.updateCadence = body.updateCadence as UpdateCadence;
    }
    if ("postmortemRequired" in body) {
      if (typeof body.postmortemRequired !== "boolean") fields.postmortemRequired = "Choose Required or Optional";
      else patch.postmortemRequired = body.postmortemRequired;
    }
    if (Object.keys(fields).length) throw validationError(fields);
    if (Object.keys(patch).length) await this.ds.getRepository(SeverityDefinition).update({ level: level as SeverityLevel }, patch);
    return this.get(level);
  }
}
