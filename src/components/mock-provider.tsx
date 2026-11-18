"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { loadData, removeCategory, removeTransaction, saveBudget, saveCategory, saveTransaction } from "@/actions/data";
import type { Category, Transaction } from "@/lib/mock-data";
import { ScreenSkeleton } from "@/components/skeleton";

type Budget = { id: string; categoryId: string; amount: number; month: number; year: number };
type User = { id: string; name: string | null; email: string; currency: string };
type ContextValue = { categories: Category[]; transactions: Transaction[]; budgets: Budget[]; user: User | null; addCategory: (category: Category) => Promise<void>; addTransaction: (transaction: Transaction) => Promise<void>; updateTransaction: (transaction: Transaction) => Promise<void>; deleteTransaction: (id: string) => Promise<void>; deleteCategory: (id: string) => Promise<void>; setBudget: (value: Omit<Budget, "id">) => Promise<void> };
const Context = createContext<ContextValue | null>(null);
export function MockProvider({ children }: { children: React.ReactNode }) {
  const path = usePathname(); const router = useRouter(); const authPage = path === "/login" || path === "/register";
  const [data, setData] = useState<{ categories: Category[]; transactions: Transaction[]; budgets: Budget[]; user: User | null }>({ categories: [], transactions: [], budgets: [], user: null });
  const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const refresh = useCallback(async () => { const value = await loadData(); if (!value) throw new Error("Требуется вход"); setData(value); }, []);
  useEffect(() => { if (authPage) return; let live = true; loadData().then((value) => { if (live) { if (!value) { router.replace("/login"); return; } setData(value); setLoading(false); } }).catch(() => { if (!live) return; setError("Не удалось загрузить данные. Проверьте подключение к базе и обновите страницу."); setLoading(false); }); return () => { live = false; }; }, [authPage, router]);
  const value: ContextValue = { ...data,
    addCategory: async (category) => { await saveCategory({ name: category.name, type: category.type, color: category.color, icon: category.icon }); await refresh(); },
    addTransaction: async (transaction) => { await saveTransaction(transaction); await refresh(); },
    updateTransaction: async (transaction) => { await saveTransaction(transaction, transaction.id); await refresh(); },
    deleteTransaction: async (id) => { await removeTransaction(id); await refresh(); },
    deleteCategory: async (id) => { await removeCategory(id); await refresh(); },
    setBudget: async (budget) => { await saveBudget(budget); await refresh(); },
  };
  return <Context.Provider value={value}>{!authPage && (loading || error) ? <main className="mx-auto max-w-5xl p-8">{error ? <p role="alert">{error}</p> : <ScreenSkeleton />}</main> : children}</Context.Provider>;
}
export function useMock() { const value = useContext(Context); if (!value) throw new Error("Data provider is missing"); return value; }
