import { Router } from "express";
import type { adminController } from "../controllers/admin.controller";
import type { authController } from "../controllers/auth.controller";
import { defineRoute } from "./registry";

/** Plan §4.3. Mounted under /api. */
export function buildApiRouter(auth: ReturnType<typeof authController>, admin: ReturnType<typeof adminController>): Router {
  const r = Router();
  const pub = { kind: "public" } as const;
  const signedIn = { kind: "signedIn" } as const;
  const adminOnly = { kind: "capability", capability: "admin.manage" } as const;

  defineRoute(r, { method: "GET", path: "/auth/config", access: pub, handler: auth.config });
  defineRoute(r, { method: "GET", path: "/auth/sso/start", access: pub, handler: auth.ssoStart });
  defineRoute(r, { method: "POST", path: "/auth/sso/callback", access: pub, handler: auth.ssoCallback });
  defineRoute(r, { method: "POST", path: "/auth/password", access: pub, handler: auth.password });
  defineRoute(r, { method: "POST", path: "/auth/sign-out", access: signedIn, handler: auth.signOut });
  defineRoute(r, { method: "GET", path: "/me", access: signedIn, handler: auth.me });

  defineRoute(r, { method: "GET", path: "/admin/users", access: adminOnly, handler: admin.listUsers });
  defineRoute(r, { method: "POST", path: "/admin/users", access: adminOnly, handler: admin.createUser });
  defineRoute(r, { method: "PATCH", path: "/admin/users/:id", access: adminOnly, handler: admin.updateUser });
  defineRoute(r, { method: "POST", path: "/admin/users/:id/deactivate", access: adminOnly, handler: admin.deactivateUser });

  defineRoute(r, { method: "GET", path: "/teams", access: signedIn, handler: admin.listTeams });
  defineRoute(r, { method: "POST", path: "/admin/teams", access: adminOnly, handler: admin.createTeam });
  defineRoute(r, { method: "PATCH", path: "/admin/teams/:id", access: adminOnly, handler: admin.updateTeam });
  defineRoute(r, { method: "DELETE", path: "/admin/teams/:id", access: adminOnly, handler: admin.deleteTeam });

  defineRoute(r, { method: "GET", path: "/severity-levels", access: signedIn, handler: admin.listSeverity });
  defineRoute(r, { method: "PATCH", path: "/admin/severity-levels/:level", access: adminOnly, handler: admin.updateSeverity });
  return r;
}
