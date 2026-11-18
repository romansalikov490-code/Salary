"use server";

import { randomUUID } from "node:crypto";
import { hash, compare } from "bcryptjs";
import { eq, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { z } from "zod";
import { getDb } from "@/db";
import { authAttempts, categories, sessions, users } from "@/db/schema";
import { defaultCategories } from "@/db/seed";
import { COOKIE_NAME, signSession, verifySession } from "@/lib/session-token";

const credentials = z.object({ email: z.string().trim().email().max(254).transform((s) => s.toLowerCase()), password: z.string().min(8).max(72) });
async function createSession(userId: string) {
  const id = randomUUID(); const token = await signSession(id); const expiresAt = new Date(Date.now() + 30 * 86400000);
  await getDb().insert(sessions).values({ id, userId, expiresAt });
  (await cookies()).set(COOKIE_NAME, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires: expiresAt });
}
export async function authenticate(input: { email: string; password: string; name?: string }, register: boolean): Promise<{ error?: string }> {
  const result = credentials.safeParse(input);
  if (!result.success || new TextEncoder().encode(input.password).length > 72) return { error: "Проверьте email и пароль (от 8 символов и не более 72 байт)." };
  const { email, password } = result.data;
  try {
    await signSession("configuration-check");
    const db = getDb();
    const now = Math.floor(Date.now() / 1000); const cutoff = now - 900;
    const [attempt] = await db.insert(authAttempts).values({ email, attempts: 1, windowStart: now }).onConflictDoUpdate({ target: authAttempts.email, set: { attempts: sql`case when ${authAttempts.windowStart} <= ${cutoff} then 1 else ${authAttempts.attempts} + 1 end`, windowStart: sql`case when ${authAttempts.windowStart} <= ${cutoff} then ${now} else ${authAttempts.windowStart} end` } }).returning({ attempts: authAttempts.attempts });
    if (attempt.attempts > 10) return { error: "Слишком много попыток. Попробуйте снова через 15 минут." };
    if (register) {
      const name = z.string().trim().min(1).max(100).safeParse(input.name);
      if (!name.success) return { error: "Укажите имя длиной до 100 символов." };
      const id = randomUUID(); const passwordHash = await hash(password, 12);
      await db.batch([db.insert(users).values({ id, email, passwordHash, name: name.data }), db.insert(categories).values(defaultCategories.map(({ key, ...category }) => ({ ...category, id: randomUUID(), userId: id, isDefault: true, defaultKey: key })))]);
      await createSession(id);
    } else {
      const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (!user || !(await compare(password, user.passwordHash))) return { error: "Неверная почта или пароль." };
      await createSession(user.id);
    }
    await db.delete(authAttempts).where(eq(authAttempts.email, email));
    return {};
  } catch { return { error: register ? "Не удалось зарегистрироваться. Проверьте данные и подключение к базе." : "Не удалось войти. Проверьте подключение к базе." }; }
}
export async function logout() {
  const jar = await cookies(); const token = jar.get(COOKIE_NAME)?.value;
  const id = token ? await verifySession(token) : null;
  if (id) await getDb().delete(sessions).where(eq(sessions.id, id));
  jar.delete(COOKIE_NAME);
}
