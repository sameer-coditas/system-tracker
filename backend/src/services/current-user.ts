import type { Request } from "express";
import type { GlobalRole } from "../entities/roles";
import type { User } from "../entities/User";

/** Current-user interface for every module (Spec §7): identity, global role, time zone. */
export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: GlobalRole;
  timezone: string;
}

export const toCurrentUser = (u: User): CurrentUser => ({ id: u.id, name: u.name, email: u.email, role: u.role, timezone: u.timezone });

/** Returns the signed-in user of this request, or null. Set by the authentication gate. */
export function getCurrentUser(req: Request): CurrentUser | null {
  return req.user ? toCurrentUser(req.user) : null;
}
