"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { BarChart3, ChevronLeft, ChevronRight, CircleUserRound, Eye, EyeOff, LayoutDashboard, List, Moon, Plus, Settings, Sun, Tags, Wallet, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { OperationForm } from "@/components/operation-form";
import { PageMotion } from "@/components/motion";

const navigation = [
  { href: "/", label: "Обзор", icon: LayoutDashboard },
  { href: "/transactions", label: "Операции", icon: List },
  { href: "/analytics", label: "Аналитика", icon: BarChart3 },
  { href: "/categories", label: "Категории", icon: Tags },
  { href: "/settings", label: "Настройки", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mounted, setMounted] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => setMounted(true), []);

  if (path === "/login" || path === "/register") return <div className="app-background min-h-screen">{children}</div>;

  return <div className={cn("app-background min-h-screen", hidden && "balances-hidden")}>
    <aside className={cn("fixed inset-y-0 left-0 z-20 hidden flex-col border-r border-black/[0.06] bg-white/65 backdrop-blur-xl transition-[width] duration-300 dark:border-white/[0.08] dark:bg-gray-950/60 lg:flex", collapsed ? "w-[76px]" : "w-[260px]")}>
      <div className={cn("flex h-24 items-center", collapsed ? "justify-center" : "px-6")}><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/25"><Wallet size={20} /></div>{!collapsed && <span className="ml-3 text-xl font-semibold tracking-tight">salary<span className="text-emerald-500">.</span></span>}</div>
      <nav aria-label="Основная навигация" className="flex-1 space-y-1 px-3">{navigation.map(({ href, label, icon: Icon }) => <Link key={href} href={href} aria-label={label} aria-current={path === href ? "page" : undefined} className={cn("flex h-12 items-center gap-3 rounded-2xl px-4 text-sm font-medium transition-colors", path === href ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "text-muted-foreground hover:bg-black/5 hover:text-foreground dark:hover:bg-white/5", collapsed && "justify-center px-0")}><Icon size={20} className="shrink-0" />{!collapsed && label}</Link>)}</nav>
      <div className="p-3"><button type="button" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? "Развернуть меню" : "Свернуть меню"} className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm text-muted-foreground transition-colors hover:bg-black/5 hover:text-foreground dark:hover:bg-white/5">{collapsed ? <ChevronRight size={18} /> : <><ChevronLeft size={18} /> Свернуть меню</>}</button></div>
    </aside>
    <div className={cn("transition-[padding] duration-300", collapsed ? "lg:pl-[76px]" : "lg:pl-[260px]")}>
      <header className="flex h-20 items-center justify-between gap-4 px-5 sm:px-8 lg:px-10"><Link href="/" className="flex items-center gap-2 text-lg font-semibold lg:hidden"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-white"><Wallet size={18} /></span>salary<span className="-ml-2 text-emerald-500">.</span></Link><p className="hidden text-sm text-muted-foreground lg:block">Ваше пространство для финансов</p><div className="ml-auto flex items-center gap-1 sm:gap-2"><Button variant="ghost" size="icon" onClick={() => setHidden(!hidden)} aria-label={hidden ? "Показать суммы" : "Скрыть суммы"} aria-pressed={hidden}>{hidden ? <EyeOff size={19} /> : <Eye size={19} />}</Button><Button variant="ghost" size="icon" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")} aria-label={mounted && resolvedTheme === "dark" ? "Включить светлую тему" : "Включить тёмную тему"}>{mounted && resolvedTheme === "dark" ? <Sun size={19} /> : <Moon size={19} />}</Button><Link href="/settings" aria-label="Профиль и настройки" className="ml-1 flex h-10 w-10 items-center justify-center rounded-full border border-emerald-500/15 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"><CircleUserRound size={21} /></Link><Button className="ml-3 hidden lg:inline-flex" onClick={() => dialog.current?.showModal()}><Plus size={18} /> Добавить операцию</Button></div></header>
      <main className="mx-auto w-full max-w-7xl px-5 pb-32 pt-6 sm:px-8 lg:px-10 lg:pb-12"><PageMotion key={path}>{children}</PageMotion></main>
    </div>
    <nav aria-label="Мобильная навигация" className="fixed inset-x-0 bottom-0 z-20 border-t border-black/[0.06] bg-white/90 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-10px_35px_rgba(0,0,0,0.04)] backdrop-blur-xl dark:border-white/[0.08] dark:bg-gray-950/90 lg:hidden"><div className="mx-auto grid max-w-lg grid-cols-5 items-end">{navigation.slice(0, 4).map(({ href, label, icon: Icon }, index) => <div key={href} className={cn(index === 2 && "col-start-4")}><Link href={href} aria-current={path === href ? "page" : undefined} className={cn("flex min-h-12 flex-col items-center justify-center gap-1 text-[10px] font-medium", path === href ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground")}><Icon size={20} />{label}</Link></div>)}<button type="button" onClick={() => dialog.current?.showModal()} aria-label="Добавить операцию" className="absolute bottom-[calc(1rem+env(safe-area-inset-bottom))] left-1/2 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/35 transition-transform active:scale-95"><Plus size={27} /></button></div></nav>
    <dialog ref={dialog} aria-labelledby="operation-title" className="operation-dialog glass-card m-auto w-[calc(100%-2rem)] max-w-md p-0 text-foreground backdrop:bg-slate-950/50 backdrop:backdrop-blur-sm"><div className="p-6 sm:p-8"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Новая запись</p><h2 id="operation-title" className="mt-2 text-2xl font-semibold tracking-tight">Добавить операцию</h2></div><button type="button" onClick={() => dialog.current?.close()} aria-label="Закрыть" className="rounded-full p-2 text-muted-foreground hover:bg-black/5 dark:hover:bg-white/10"><X size={20} /></button></div><OperationForm close={() => dialog.current?.close()} /></div></dialog>
  </div>;
}
