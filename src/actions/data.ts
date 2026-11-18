"use server";

import { randomUUID } from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { budgets, categories, transactions } from "@/db/schema";
import { currentUser, requireUser } from "@/lib/session";

const kind = z.enum(["expense", "income"]);
const categorySchema = z.object({ name: z.string().trim().min(1).max(40), type: kind, color: z.string().regex(/^#[0-9a-fA-F]{6}$/), icon: z.enum(["ShoppingCart", "Coffee", "Car", "Home", "ShoppingBag", "Utensils", "Wallet", "Gift", "Sparkles"]) });
const transactionSchema = z.object({ categoryId: z.string().uuid(), type: kind, amount: z.number().positive().finite().max(1000000000).refine((n) => Math.abs(n * 100 - Math.round(n * 100)) < 0.000001), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => { const d = new Date(`${value}T00:00:00Z`); return !Number.isNaN(d.valueOf()) && d.toISOString().slice(0, 10) === value; }), description: z.string().trim().max(120) });

export async function loadData() {
  const user = await currentUser(); if (!user) return null; const db = getDb();
  const [cats, txs, limits] = await Promise.all([
    db.select().from(categories).where(eq(categories.userId, user.id)),
    db.select().from(transactions).where(eq(transactions.userId, user.id)),
    db.select().from(budgets).where(eq(budgets.userId, user.id)),
  ]);
  return { user, categories: cats.map((c) => ({ id: c.id, name: c.name, type: c.type, color: c.color, icon: c.icon, deleted: c.deletedAt !== null })), transactions: txs.map((t) => ({ id: t.id, categoryId: t.categoryId, amount: t.amount / 100, date: t.date.toISOString().slice(0, 10), description: t.description ?? "", type: t.type })), budgets: limits.map((b) => ({ id: b.id, categoryId: b.categoryId, amount: b.limitAmount / 100, month: b.month, year: b.year })) };
}
export async function saveCategory(input: unknown) {
  const user = await requireUser(); const value = categorySchema.parse(input); const id = randomUUID();
  await getDb().insert(categories).values({ ...value, id, userId: user.id }); return { ...value, id };
}
export async function saveTransaction(input: unknown, id?: string) {
  const user = await requireUser(); const value = transactionSchema.parse(input); const db = getDb();
  const [category] = await db.select({ id: categories.id }).from(categories).where(and(eq(categories.id, value.categoryId), eq(categories.userId, user.id), eq(categories.type, value.type), isNull(categories.deletedAt))).limit(1);
  if (!category) throw new Error("Категория недоступна или не соответствует типу операции.");
  const fields = { categoryId: value.categoryId, type: value.type, amount: Math.round(value.amount * 100), date: new Date(`${value.date}T00:00:00Z`), description: value.description, updatedAt: new Date() };
  if (id) { z.string().uuid().parse(id); const updated = await db.update(transactions).set(fields).where(and(eq(transactions.id, id), eq(transactions.userId, user.id))).returning({ id: transactions.id }); if (!updated.length) throw new Error("Операция не найдена."); }
  else { id = randomUUID(); await db.insert(transactions).values({ ...fields, id, userId: user.id }); }
  return { ...value, id };
}
export async function removeTransaction(id: string) { const user = await requireUser(); z.string().uuid().parse(id); const deleted = await getDb().delete(transactions).where(and(eq(transactions.id, id), eq(transactions.userId, user.id))).returning({ id: transactions.id }); if (!deleted.length) throw new Error("Операция не найдена."); }
export async function removeCategory(id: string) { const user = await requireUser(); z.string().uuid().parse(id); const result = await getDb().update(categories).set({ deletedAt: new Date() }).where(and(eq(categories.id, id), eq(categories.userId, user.id), isNull(categories.deletedAt))).returning({ id: categories.id }); if (!result.length) throw new Error("Категория не найдена."); }
export async function saveBudget(input: unknown) {
  const user = await requireUser(); const value = z.object({ categoryId: z.string().uuid(), amount: z.number().finite().positive().max(1000000000).refine((n) => Math.abs(n * 100 - Math.round(n * 100)) < 0.000001), month: z.number().int().min(1).max(12), year: z.number().int().min(1).max(9999) }).parse(input); const db = getDb();
  const [cat] = await db.select({ id: categories.id }).from(categories).where(and(eq(categories.id, value.categoryId), eq(categories.userId, user.id), eq(categories.type, "expense"), isNull(categories.deletedAt))).limit(1); if (!cat) throw new Error("Категория недоступна.");
  await db.insert(budgets).values({ id: randomUUID(), userId: user.id, categoryId: value.categoryId, limitAmount: Math.round(value.amount * 100), month: value.month, year: value.year }).onConflictDoUpdate({ target: [budgets.userId, budgets.categoryId, budgets.year, budgets.month], set: { limitAmount: Math.round(value.amount * 100) } });
}
