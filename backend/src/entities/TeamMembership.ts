import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";
import type { Team } from "./Team";
import type { User } from "./User";

/** One row per team–user pair (Plan §4.1). */
@Entity({ name: "team_memberships" })
export class TeamMembership {
  @PrimaryColumn({ name: "team_id", type: "uuid" })
  teamId: string;

  @PrimaryColumn({ name: "user_id", type: "uuid" })
  userId: string;

  @ManyToOne("Team", "memberships", { onDelete: "CASCADE" })
  @JoinColumn({ name: "team_id" })
  team?: Team;

  @ManyToOne("User", "memberships", { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user?: User;
}
