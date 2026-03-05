import { db } from "./db";
import type {
  CpsSession,
  ReactionSession,
  AimSession,
  Session,
} from "@/types/sessions";

// CPS Sessions
export async function saveCpsSession(session: CpsSession) {
  await db.cpsSessions.add(session);
}

export async function getCpsSessions(): Promise<CpsSession[]> {
  return db.cpsSessions.orderBy("createdAt").reverse().toArray();
}

// Reaction Sessions
export async function saveReactionSession(session: ReactionSession) {
  await db.reactionSessions.add(session);
}

export async function getReactionSessions(): Promise<ReactionSession[]> {
  return db.reactionSessions.orderBy("createdAt").reverse().toArray();
}

// Aim Sessions
export async function saveAimSession(session: AimSession) {
  await db.aimSessions.add(session);
}

export async function getAimSessions(): Promise<AimSession[]> {
  return db.aimSessions.orderBy("createdAt").reverse().toArray();
}

// All sessions
export async function getAllSessions(): Promise<Session[]> {
  const [cps, reaction, aim] = await Promise.all([
    getCpsSessions(),
    getReactionSessions(),
    getAimSessions(),
  ]);
  return [...cps, ...reaction, ...aim].sort(
    (a, b) => b.createdAt - a.createdAt
  );
}

// Delete
export async function deleteSession(id: string, mode: string) {
  switch (mode) {
    case "cps":
      await db.cpsSessions.delete(id);
      break;
    case "reaction":
      await db.reactionSessions.delete(id);
      break;
    case "aim":
      await db.aimSessions.delete(id);
      break;
  }
}

// Clear all
export async function clearAllSessions() {
  await Promise.all([
    db.cpsSessions.clear(),
    db.reactionSessions.clear(),
    db.aimSessions.clear(),
  ]);
}
