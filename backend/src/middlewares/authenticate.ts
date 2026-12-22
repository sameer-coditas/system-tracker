import type { NextFunction, Request, RequestHandler, Response } from "express";
import { can, type Capability } from "../services/permissions";
import { SESSION_COOKIE, type SessionService } from "../services/session.service";

export const NOT_SIGNED_IN = { error: "Not signed in" } as const;

/** Loads the session's user fresh from the database on every request (AC-02.5); never rejects by itself. */
export function loadSession(sessions: SessionService): RequestHandler {
  return async (req, _res, next) => {
    req.user = await sessions.resolve(req.cookies?.[SESSION_COOKIE]);
    next();
  };
}

/**
 * Authentication gate for the API (AC-01.3): everything except the sign-in routes needs a session.
 * Runs before routing, so unknown paths are not revealed to signed-out callers either.
 */
export function apiGate(isPublic: (method: string, path: string) => boolean): RequestHandler {
  return (req, res, next) => {
    if (isPublic(req.method, req.path)) return next();
    if (!req.user) return void res.status(401).json(NOT_SIGNED_IN);
    // Defence in depth: the whole Admin API is Admin-only (AC-03.4), including routes other modules add later.
    if (req.path === "/admin" || req.path.startsWith("/admin/")) {
      if (!can(req.user, "admin.manage")) return void res.status(403).json({ error: "Forbidden", role: req.user.role });
    }
    next();
  };
}

export const requireSignedIn: RequestHandler = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return void res.status(401).json(NOT_SIGNED_IN);
  next();
};

export function requireCapability(capability: Capability): RequestHandler {
  return (req, res, next) => {
    if (!req.user) return void res.status(401).json(NOT_SIGNED_IN);
    if (!can(req.user, capability)) return void res.status(403).json({ error: "Forbidden", role: req.user.role });
    next();
  };
}
