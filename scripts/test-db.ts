import assert from "node:assert/strict";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { eq } from "drizzle-orm";
import { budgets, categories, transactions, users } from "../src/db/schema";
import { defaultCategories, seedDefaultCategories } from "../src/db/seed";

async function main() {
  const client = createClient({ url: "file::memory:" });
  try {
    await client.execute("PRAGMA foreign_keys = ON");
    const db = drizzle(client);
    await migrate(db, { migrationsFolder: "./drizzle" });
    await db.insert(users).values([{ id: "u1", email: "one@example.test", passwordHash: "test" }, { id: "u2", email: "two@example.test", passwordHash: "test" }]);
    await seedDefaultCategories(db, "u1");
    await seedDefaultCategories(db, "u1");
    await seedDefaultCategories(db, "u2");
    const first = await db.select().from(categories).where(eq(categories.userId, "u1"));
    const second = await db.select().from(categories).where(eq(categories.userId, "u2"));
    assert.equal(first.length, defaultCategories.length);
    assert.equal(second.length, defaultCategories.length);
    assert.notEqual(first[0].id, second[0].id);
    const categoryId = first[0].id;
    await db.insert(transactions).values({ id: "t1", userId: "u1", categoryId, amount: 10000, type: "expense", date: new Date() });
    await assert.rejects(db.insert(transactions).values({ id: "invalid", userId: "u1", categoryId, amount: 0, type: "expense", date: new Date() }));
    await assert.rejects(db.insert(budgets).values({ id: "invalid", userId: "u1", categoryId, limitAmount: 10000, month: 13, year: 2026 }));
    await db.insert(budgets).values({ id: "b1", userId: "u1", categoryId, limitAmount: 10000, month: 11, year: 2026 });
    await assert.rejects(db.insert(budgets).values({ id: "b2", userId: "u1", categoryId, limitAmount: 10000, month: 11, year: 2026 }));
    await db.delete(users).where(eq(users.id, "u1"));
    assert.equal((await db.select().from(transactions)).length, 0);
    assert.equal((await db.select().from(budgets)).length, 0);
    assert.equal((await db.select().from(categories).where(eq(categories.userId, "u2"))).length, defaultCategories.length);
    console.log("Миграция, сидирование, ограничения и каскадное удаление проверены на временной базе.");
  } finally { client.close(); }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
