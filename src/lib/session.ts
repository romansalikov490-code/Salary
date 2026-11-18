import "server-only";
import { cookies } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import { getDb } from "@/db";
import { sessions, users } from "@/db/schema";
import { COOKIE_NAME, verifySession } from "@/lib/session-token";

export async function currentUser() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  const id = await verifySession(token);
  if (!id) return null;
  const rows = await getDb().select({ id: users.id, name: users.name, email: users.email, currency: users.currency }).from(sessions).innerJoin(users, eq(sessions.userId, users.id)).where(and(eq(sessions.id, id), gt(sessions.expiresAt, new Date()))).limit(1);
  return rows[0] ?? null;
}

export async function requireUser() { const user = await currentUser(); if (!user) throw new Error("Требуется вход в аккаунт."); return user; }
