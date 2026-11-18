import { Car, Coffee, Gift, Home, ShoppingBag, ShoppingCart, Sparkles, Utensils, Wallet, type LucideIcon } from "lucide-react";

export type Kind = "expense" | "income";
export type Category = { id: string; name: string; type: Kind; color: string; icon: string; deleted?: boolean };
export type Transaction = { id: string; categoryId: string; amount: number; date: string; description: string; type: Kind };
export const icons: Record<string, LucideIcon> = { ShoppingCart, Coffee, Car, Home, ShoppingBag, Utensils, Wallet, Gift, Sparkles };
export const colors = ["#F97316", "#3B82F6", "#A855F7", "#F43F5E", "#10B981", "#6366F1", "#EAB308", "#14B8A6"];
export const initialCategories: Category[] = [
  { id: "food", name: "Продукты", type: "expense", color: "#F97316", icon: "ShoppingCart" },
  { id: "cafe", name: "Кафе и рестораны", type: "expense", color: "#F43F5E", icon: "Coffee" },
  { id: "transport", name: "Транспорт", type: "expense", color: "#3B82F6", icon: "Car" },
  { id: "home", name: "Жильё", type: "expense", color: "#A855F7", icon: "Home" },
  { id: "shopping", name: "Покупки", type: "expense", color: "#6366F1", icon: "ShoppingBag" },
  { id: "salary", name: "Зарплата", type: "income", color: "#10B981", icon: "Wallet" },
  { id: "other", name: "Другие доходы", type: "income", color: "#14B8A6", icon: "Gift" },
];
export const initialTransactions: Transaction[] = [
  { id: "1", categoryId: "food", type: "expense", amount: 3250, date: "2026-11-18", description: "Продукты на неделю" },
  { id: "2", categoryId: "cafe", type: "expense", amount: 850, date: "2026-11-18", description: "Кофе и завтрак" },
  { id: "3", categoryId: "transport", type: "expense", amount: 490, date: "2026-11-17", description: "Такси" },
  { id: "4", categoryId: "salary", type: "income", amount: 125000, date: "2026-11-15", description: "Зарплата" },
  { id: "5", categoryId: "home", type: "expense", amount: 18500, date: "2026-11-12", description: "Коммунальные платежи" },
  { id: "6", categoryId: "shopping", type: "expense", amount: 5400, date: "2026-11-09", description: "Покупки для дома" },
  { id: "7", categoryId: "food", type: "expense", amount: 2800, date: "2026-11-04", description: "Супермаркет" },
  { id: "8", categoryId: "other", type: "income", amount: 12000, date: "2026-11-02", description: "Подработка" },
];
export const formatMoney = (value: number) => new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value);
export const formatDate = (value: string) => new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`));
