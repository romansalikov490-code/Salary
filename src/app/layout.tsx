import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { AppShell } from "@/components/layout/app-shell";
import { MockProvider } from "@/components/mock-provider";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin", "cyrillic"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = { title: "Salary", description: "Персональный финансовый трекер" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru" suppressHydrationWarning><body className={`${inter.variable} ${jetbrains.variable}`}><ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange><MockProvider><AppShell>{children}</AppShell><Toaster position="bottom-center" richColors closeButton /></MockProvider></ThemeProvider></body></html>;
}
