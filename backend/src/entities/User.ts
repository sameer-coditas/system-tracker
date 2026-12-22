import { Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import type { GlobalRole } from "./roles";
import type { TeamMembership } from "./TeamMembership";

@Entity({ name: "users" })
export class User {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar", length: 200 })
  name: string;

  @Index({ unique: true })
  @Column({ type: "varchar", length: 320 })
  email: string;

  /** IANA time zone, e.g. Asia/Kolkata. */
  @Column({ type: "varchar", length: 64 })
  timezone: string;

  @Index()
  @Column({ name: "global_role", type: "varchar", length: 16 })
  role: GlobalRole;

  @Column({ type: "boolean", default: true })
  active: boolean;

  @OneToMany("TeamMembership", "user")
  memberships?: TeamMembership[];

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt: Date;
}
