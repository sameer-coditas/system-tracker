import type { CookieOptions, Request, Response } from "express";
import type { DataSource } from "typeorm";
import type { AppConfig } from "../config/env";
import { PasswordCredential } from "../entities/PasswordCredential";
import { User } from "../entities/User";
import { burnPasswordCheck, verifyPassword } from "../services/auth/password";
import { SsoError, type SsoService, type SsoTransaction } from "../services/auth/sso.service";
import { getCurrentUser, toCurrentUser } from "../services/current-user";
import { SESSION_COOKIE, type SessionService } from "../services/session.service";

export const SSO_TX_COOKIE = "st_sso";
const WRONG_CREDENTIALS = "Email or password is not correct.";

export function authController(deps: { cfg: AppConfig; ds: DataSource; sso: SsoService; sessions: SessionService }) {
  const { cfg, ds, sso, sessions } = deps;

  // AC-01.4: the session cookie is always Secure and HttpOnly. Browsers accept Secure cookies on http://localhost.
  const sessionCookie: CookieOptions = { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: cfg.sessionTtlHours * 3600_000 };
  // The IdP posts the callback cross-site, so the short-lived transaction cookie must be SameSite=None.
  const txCookie: CookieOptions = { httpOnly: true, secure: true, sameSite: "none", path: "/api/auth/sso", maxAge: 10 * 60_000, signed: true };

  async function startSession(res: Response, userId: string) {
    res.cookie(SESSION_COOKIE, await sessions.create(userId), sessionCookie);
  }

  const findUserByEmail = (email: string) =>
    ds.getRepository(User).createQueryBuilder("u").where("lower(u.email) = lower(:email)", { email }).getOne();

  return {
    config(_req: Request, res: Response) {
      res.json({ passwordFallback: cfg.passwordFallback, ssoProtocol: sso.protocol });
    },

    async ssoStart(req: Request, res: Response) {
      try {
        const { redirectUrl, transaction } = await sso.start(req.query.next);
        if (transaction) res.cookie(SSO_TX_COOKIE, transaction, txCookie);
        res.redirect(302, redirectUrl);
      } catch (err) {
        console.error("SSO start failed:", (err as Error).message);
        res.redirect(303, "/sign-in?error=sso_failed");
      }
    },

    async ssoCallback(req: Request, res: Response) {
      const tx = req.signedCookies?.[SSO_TX_COOKIE] as SsoTransaction | undefined;
      res.clearCookie(SSO_TX_COOKIE, { ...txCookie, maxAge: undefined });
      let identity: { email: string; next: string };
      try {
        identity = await sso.finish((req.body ?? {}) as Record<string, string>, tx || undefined);
      } catch (err) {
        if (!(err instanceof SsoError)) console.error(err);
        return res.redirect(303, "/sign-in?error=sso_failed");
      }
      const user = await findUserByEmail(identity.email);
      // ASSUMPTION (OP-3): first-time SSO users are not provisioned; an Admin creates the user first (Plan §8).
      if (!user) return res.redirect(303, "/sign-in?error=no_account");
      if (!user.active) return res.redirect(303, "/sign-in?error=deactivated");
      await startSession(res, user.id);
      res.redirect(303, identity.next);
    },

    async password(req: Request, res: Response) {
      if (!cfg.passwordFallback) return void res.status(404).json({ error: "Email and password sign-in is not enabled." });
      const email = typeof req.body?.email === "string" ? req.body.email.trim() : "";
      const password = typeof req.body?.password === "string" ? req.body.password : "";
      const user = email ? await findUserByEmail(email) : null;
      const cred = user
        ? await ds.getRepository(PasswordCredential).createQueryBuilder("c").addSelect("c.passwordHash").where("c.userId = :id", { id: user.id }).getOne()
        : null;
      if (!user || !cred || !password) {
        await burnPasswordCheck(password);
        return void res.status(401).json({ error: WRONG_CREDENTIALS });
      }
      if (!(await verifyPassword(password, cred.passwordHash))) return void res.status(401).json({ error: WRONG_CREDENTIALS });
      if (!user.active) return void res.status(403).json({ error: "Your account is deactivated.", code: "deactivated" });
      await startSession(res, user.id);
      res.json({ user: toCurrentUser(user) });
    },

    async signOut(req: Request, res: Response) {
      await sessions.destroy(req.cookies?.[SESSION_COOKIE]);
      res.clearCookie(SESSION_COOKIE, { ...sessionCookie, maxAge: undefined });
      res.status(204).end();
    },

    me(req: Request, res: Response) {
      res.json(getCurrentUser(req));
    },
  };
}
