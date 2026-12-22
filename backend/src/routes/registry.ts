// Every API route is declared through defineRoute() with an access rule, so no endpoint can exist
// without an authorization check (BR-2). TC-ADM-024 walks the router and fails on any route that was not.
import type { NextFunction, Request, RequestHandler, Response, Router } from "express";
import { requireCapability, requireSignedIn } from "../middlewares/authenticate";
import type { Capability } from "../services/permissions";

export type Access = { kind: "public" } | { kind: "signedIn" } | { kind: "capability"; capability: Capability };
export type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

/**
 * Routes reachable without a session: sign-in only (AC-01.3). The inbound webhook of
 * 02-notifications-integrations is added here when it exists; it authenticates with its own token.
 */
export const PUBLIC_ROUTE_ALLOWLIST: string[] = [
  "GET /auth/config",
  "GET /auth/sso/start",
  "POST /auth/sso/callback",
  "POST /auth/password",
];

/**
 * Write routes a Viewer may call (AC-02.3: Viewers edit nothing except their own items, e.g. subscriptions).
 * Each must restrict itself to the caller's own records. Modules add their own-item routes here.
 */
export const VIEWER_WRITE_ALLOWLIST: string[] = ["POST /auth/sign-out"];

const declared = new WeakMap<Router, Map<string, Access>>();

export interface RouteDef {
  method: Method;
  path: string;
  access: Access;
  handler: (req: Request, res: Response, next: NextFunction) => unknown;
}

export function defineRoute(router: Router, def: RouteDef): void {
  const key = `${def.method} ${def.path}`;
  if (def.access.kind === "public" && !PUBLIC_ROUTE_ALLOWLIST.includes(key)) {
    throw new Error(`${key} is public but not on PUBLIC_ROUTE_ALLOWLIST`);
  }
  const guards: RequestHandler[] =
    def.access.kind === "public" ? [] : def.access.kind === "signedIn" ? [requireSignedIn] : [requireSignedIn, requireCapability(def.access.capability)];
  const map = declared.get(router) ?? new Map<string, Access>();
  map.set(key, def.access);
  declared.set(router, map);
  const route = router.route(def.path) as unknown as Record<string, (...h: RequestHandler[]) => unknown>;
  route[def.method.toLowerCase()](...guards, def.handler as RequestHandler);
}

export interface MountedRoute {
  method: Method;
  path: string;
  access?: Access;
}

/** Lists every route actually mounted on the router, with the access rule it was declared with (if any). */
export function listRegisteredRoutes(router: Router): MountedRoute[] {
  const map = declared.get(router) ?? new Map<string, Access>();
  const out: MountedRoute[] = [];
  for (const layer of (router as unknown as { stack: { route?: { path: string; methods: Record<string, boolean> } }[] }).stack) {
    if (!layer.route) continue;
    for (const [m, on] of Object.entries(layer.route.methods)) {
      if (!on || m === "_all") continue;
      const method = m.toUpperCase() as Method;
      out.push({ method, path: layer.route.path, access: map.get(`${method} ${layer.route.path}`) });
    }
  }
  return out;
}

export function isPublicRequest(method: string, path: string): boolean {
  return PUBLIC_ROUTE_ALLOWLIST.includes(`${method.toUpperCase()} ${path.replace(/\/+$/, "") || "/"}`);
}
