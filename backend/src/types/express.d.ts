import type { User } from "../entities/User";

declare global {
  namespace Express {
    interface Request {
      /** Signed-in user, loaded fresh from the database for this request (null when signed out). */
      user?: User | null;
    }
  }
}

export {};
