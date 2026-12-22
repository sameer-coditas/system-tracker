import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import type { User } from "./User";
import type { TeamMembership } from "./TeamMembership";

@Entity({ name: "teams" })
export class Team {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Index()
  @Column({ type: "varchar", length: 200 })
  name: string;

  @Column({ name: "lead_id", type: "uuid", nullable: true })
  leadId: string | null;

  @ManyToOne("User", { nullable: true, onDelete: "SET NULL" })
  @JoinColumn({ name: "lead_id" })
  lead?: User | null;

  @Column({ name: "slack_channel", type: "varchar", length: 200, nullable: true })
  slackChannel: string | null;

  @Column({ name: "email_list", type: "varchar", length: 320, nullable: true })
  emailList: string | null;

  @OneToMany("TeamMembership", "team")
  memberships?: TeamMembership[];

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt: Date;
}
