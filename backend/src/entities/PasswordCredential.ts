import { Column, Entity, JoinColumn, OneToOne, PrimaryColumn } from "typeorm";
import type { User } from "./User";

/** Email+password fallback only (AC-01.2). The hash is never returned by any API. */
@Entity({ name: "password_credentials" })
export class PasswordCredential {
  @PrimaryColumn({ name: "user_id", type: "uuid" })
  userId: string;

  @OneToOne("User", { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user?: User;

  @Column({ name: "password_hash", type: "text", select: false })
  passwordHash: string;
}
