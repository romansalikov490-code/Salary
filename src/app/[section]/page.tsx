import { AuthScreen } from "@/components/auth-screen";
import { notFound } from "next/navigation";
import { Analytics, Categories, SettingsScreen, Transactions } from "@/components/screens";

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  switch (section) {
    case "transactions": return <Transactions />;
    case "analytics": return <Analytics />;
    case "categories": return <Categories />;
    case "settings": return <SettingsScreen />;
    case "login": return <AuthScreen mode="login" />;
    case "register": return <AuthScreen mode="register" />;
    default: notFound();
  }
}
