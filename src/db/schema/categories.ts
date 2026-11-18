import { sql } from "drizzle-orm";
import { check, index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { users } from "./users";

export const categories = sqliteTable("categories", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  type: text("type", { enum: ["income", "expense"] }).notNull(),
  icon: text("icon").notNull(),
  color: text("color").notNull(),
  isDefault: integer("is_default", { mode: "boolean" }).notNull().default(false),
  defaultKey: text("default_key"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
  deletedAt: integer("deleted_at", { mode: "timestamp" }),
}, (table) => [
  index("categories_user_idx").on(table.userId),
  uniqueIndex("categories_user_default_key_unique").on(table.userId, table.defaultKey),
  check("categories_type_check", sql`${table.type} in ('income', 'expense')`),
  check("categories_is_default_check", sql`${table.isDefault} in (0, 1)`),
]);
