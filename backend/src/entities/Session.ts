import { Column, CreateDateColumn, Entity, Index, PrimaryColumn } from "typeorm";

/** Server-side session. The cookie carries a random token; only its SHA-256 is stored. */
@Entity({ name: "sessions" })
export class Session {
  @PrimaryColumn({ name: "token_hash", type: "varchar", length: 64 })
  tokenHash: string;

  @Index()
  @Column({ name: "user_id", type: "uuid" })
  userId: string;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;

  @Column({ name: "expires_at", type: "timestamptz" })
  expiresAt: Date;
}
