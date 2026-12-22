import { createHash, randomBytes } from "node:crypto";
import type { DataSource } from "typeorm";
import { Session } from "../entities/Session";
import { User } from "../entities/User";

export const SESSION_COOKIE = "st_session";

const sha256 = (token: string) => createHash("sha256").update(token).digest("hex");

export class SessionService {
  constructor(private readonly ds: DataSource, private readonly ttlHours: number) {}

  /** Creates a session and returns the opaque token for the cookie. Only its hash is stored. */
  async create(userId: string): Promise<string> {
    const token = randomBytes(32).toString("base64url");
    await this.ds.getRepository(Session).insert({
      tokenHash: sha256(token),
      userId,
      expiresAt: new Date(Date.now() + this.ttlHours * 3600_000),
    });
    return token;
  }

  /**
   * Resolves a token to its user, read fresh from the database (AC-02.5: role changes apply on the next request).
   * Expired sessions and sessions of deactivated users are deleted and resolve to null (AC-03.1).
   */
  async resolve(token: string | undefined): Promise<User | null> {
    if (!token) return null;
    const tokenHash = sha256(token);
    const session = await this.ds.getRepository(Session).findOneBy({ tokenHash });
    if (!session) return null;
    const user = session.expiresAt.getTime() > Date.now() ? await this.ds.getRepository(User).findOneBy({ id: session.userId }) : null;
    if (!user || !user.active) {
      await this.ds.getRepository(Session).delete({ tokenHash });
      return null;
    }
    return user;
  }

  async destroy(token: string | undefined): Promise<void> {
    if (token) await this.ds.getRepository(Session).delete({ tokenHash: sha256(token) });
  }

  async destroyAllFor(userId: string): Promise<void> {
    await this.ds.getRepository(Session).delete({ userId });
  }
}
