import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const authAttempts = sqliteTable("auth_attempts", {
  email: text("email").primaryKey(),
  attempts: integer("attempts").notNull(),
  windowStart: integer("window_start").notNull(),
});
