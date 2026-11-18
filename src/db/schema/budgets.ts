import { sql } from "drizzle-orm";
import { check, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { users } from "./users";
import { categories } from "./categories";

export const budgets = sqliteTable("budgets", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  categoryId: text("category_id").notNull().references(() => categories.id),
  limitAmount: integer("limit_amount").notNull(),
  month: integer("month").notNull(),
  year: integer("year").notNull(),
}, (table) => [
  uniqueIndex("budgets_user_category_month_unique").on(table.userId, table.categoryId, table.year, table.month),
  check("budgets_limit_check", sql`typeof(${table.limitAmount}) = 'integer' and ${table.limitAmount} > 0`),
  check("budgets_month_check", sql`typeof(${table.month}) = 'integer' and ${table.month} between 1 and 12`),
  check("budgets_year_check", sql`typeof(${table.year}) = 'integer' and ${table.year} between 1 and 9999`),
]);
