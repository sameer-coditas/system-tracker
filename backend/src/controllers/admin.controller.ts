import type { Request, Response } from "express";
import type { SeverityService } from "../services/severity.service";
import type { TeamService } from "../services/team.service";
import type { UserService } from "../services/user.service";

const param = (req: Request, name: string) => String(req.params[name]);

export function adminController(deps: { users: UserService; teams: TeamService; severity: SeverityService }) {
  const { users, teams, severity } = deps;
  return {
    listUsers: async (_req: Request, res: Response) => void res.json(await users.list()),
    createUser: async (req: Request, res: Response) => void res.status(201).json(await users.create(req.body)),
    updateUser: async (req: Request, res: Response) => void res.json(await users.update(param(req, "id"), req.body)),
    deactivateUser: async (req: Request, res: Response) => void res.json(await users.deactivate(param(req, "id"))),

    listTeams: async (_req: Request, res: Response) => void res.json(await teams.list()),
    createTeam: async (req: Request, res: Response) => void res.status(201).json(await teams.create(req.body)),
    updateTeam: async (req: Request, res: Response) => void res.json(await teams.update(param(req, "id"), req.body)),
    deleteTeam: async (req: Request, res: Response) => {
      await teams.delete(param(req, "id"));
      res.status(204).end();
    },

    listSeverity: async (_req: Request, res: Response) => void res.json(await severity.list()),
    updateSeverity: async (req: Request, res: Response) => void res.json(await severity.update(param(req, "level"), req.body)),
  };
}
