import { randomUUID } from "node:crypto";
import type { LibSQLDatabase } from "drizzle-orm/libsql";
import { categories } from "./schema";

export const defaultCategories = [
  { key: "groceries", name: "Продукты", type: "expense", icon: "ShoppingCart", color: "#F97316" },
  { key: "cafes", name: "Кафе и рестораны", type: "expense", icon: "Coffee", color: "#F43F5E" },
  { key: "transport", name: "Транспорт", type: "expense", icon: "Car", color: "#3B82F6" },
  { key: "housing", name: "Жильё", type: "expense", icon: "Home", color: "#A855F7" },
  { key: "shopping", name: "Покупки", type: "expense", icon: "ShoppingBag", color: "#6366F1" },
  { key: "salary", name: "Зарплата", type: "income", icon: "Wallet", color: "#10B981" },
  { key: "other-income", name: "Другие доходы", type: "income", icon: "Gift", color: "#14B8A6" },
] as const;

/** Call after the user exists; repeated calls preserve existing categories. */
export async function seedDefaultCategories(db: LibSQLDatabase, userId: string) {
  if (!userId.trim()) throw new Error("Для создания категорий нужен идентификатор пользователя.");
  await db.insert(categories).values(defaultCategories.map(({ key, ...category }) => ({
    ...category, id: randomUUID(), userId, isDefault: true, defaultKey: key,
  }))).onConflictDoNothing({ target: [categories.userId, categories.defaultKey] });
}
