import Dexie, { type EntityTable } from "dexie";
import type { CpsSession, ReactionSession, AimSession } from "@/types/sessions";

const db = new Dexie("ReactionLabDB") as Dexie & {
  cpsSessions: EntityTable<CpsSession, "id">;
  reactionSessions: EntityTable<ReactionSession, "id">;
  aimSessions: EntityTable<AimSession, "id">;
};

db.version(1).stores({
  cpsSessions: "id, createdAt, cps",
  reactionSessions: "id, createdAt, mean",
  aimSessions: "id, createdAt, accuracy",
});

export { db };
