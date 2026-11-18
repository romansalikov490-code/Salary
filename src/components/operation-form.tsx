"use client";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { useMock } from "@/components/mock-provider";
import type { Kind } from "@/lib/mock-data";
import { formatMoney } from "@/lib/mock-data";
import { toast } from "sonner";

export function OperationForm({ close }: { close: () => void }) {
  const { categories, addTransaction } = useMock();
  const [type, setType] = useState<Kind>("expense");
  const [error, setError] = useState("");
  const available = categories.filter((category) => category.type === type && !category.deleted);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const data = new FormData(event.currentTarget); const amount = Number(String(data.get("amount")).replace(",", "."));
    if (!Number.isFinite(amount) || amount <= 0 || !available.some((category) => category.id === data.get("category"))) { setError("Укажите положительную сумму и категорию."); return; }
    const form = event.currentTarget;
    try { await addTransaction({ id: crypto.randomUUID(), type, amount, categoryId: String(data.get("category")), date: String(data.get("date")), description: String(data.get("description")).trim() }); form.reset(); setError(""); close(); toast.success(`${type === "expense" ? "Расход" : "Доход"} ${formatMoney(amount)} добавлен`); } catch { setError("Не удалось сохранить операцию. Проверьте сумму и попробуйте снова."); }
  }
  return <form onSubmit={submit} className="mt-6 space-y-4"><div className="flex rounded-full bg-muted p-1">{(["expense", "income"] as const).map((item) => <button key={item} type="button" onClick={() => setType(item)} aria-pressed={type === item} className={`flex-1 rounded-full py-2 text-sm font-medium ${type === item ? "bg-white text-foreground shadow-sm dark:bg-gray-700" : "text-muted-foreground"}`}>{item === "expense" ? "Расход" : "Доход"}</button>)}</div><label className="field-label">Сумма, ₽<input className="field" name="amount" inputMode="decimal" placeholder="0,00" required /></label><label className="field-label">Категория<select key={type} className="field" name="category" required>{available.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label className="field-label">Дата<input className="field" type="date" name="date" defaultValue={new Date().toLocaleDateString("en-CA")} required /></label><label className="field-label">Комментарий<input className="field" name="description" maxLength={120} placeholder="Например, кофе с собой" /></label>{error && <p role="alert" className="text-sm text-rose-500">{error}</p>}<Button className="w-full" type="submit">Добавить операцию</Button></form>;
}
