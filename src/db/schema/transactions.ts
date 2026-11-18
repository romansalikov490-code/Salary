import { sql } from "drizzle-orm";
import { check, index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { users } from "./users";
import { categories } from "./categories";

export const transactions = sqliteTable("transactions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  categoryId: text("category_id").notNull().references(() => categories.id),
  amount: integer("amount").notNull(), // Minor currency units, e.g. kopecks.
  type: text("type", { enum: ["income", "expense"] }).notNull(),
  date: integer("date", { mode: "timestamp" }).notNull(),
  description: text("description"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
}, (table) => [
  index("transactions_user_date_idx").on(table.userId, table.date),
  index("transactions_category_idx").on(table.categoryId),
  check("transactions_amount_check", sql`typeof(${table.amount}) = 'integer' and ${table.amount} > 0`),
  check("transactions_type_check", sql`${table.type} in ('income', 'expense')`),
]);
