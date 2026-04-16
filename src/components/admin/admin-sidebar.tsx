"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { adminNav } from "@/config/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  Package,
  CreditCard,
  Receipt,
  Activity,
  ArrowLeft,
} from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  "admin.nav.dashboard": <LayoutDashboard className="h-4 w-4" />,
  "admin.nav.users": <Users className="h-4 w-4" />,
  "admin.nav.plans": <Package className="h-4 w-4" />,
  "admin.nav.subscriptions": <CreditCard className="h-4 w-4" />,
  "admin.nav.payments": <Receipt className="h-4 w-4" />,
  "admin.nav.observability": <Activity className="h-4 w-4" />,
};

export function AdminSidebar() {
  const t = useTranslations();
  const pathname = usePathname();

  return (
    <aside className="bg-muted/30 hidden w-64 border-r md:block">
      <div className="flex h-14 items-center border-b px-6">
        <Link href="/admin" className="text-lg font-bold">
          {t("admin.title")}
        </Link>
      </div>
      <nav className="flex flex-col gap-1 p-4">
        {adminNav.map((item) => {
          const isActive =
            item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              {iconMap[item.labelKey]}
              {t(item.labelKey)}
            </Link>
          );
        })}
        <div className="my-2 border-t" />
        <Link
          href="/inicio"
          className="text-muted-foreground hover:bg-accent hover:text-foreground flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("admin.backToDashboard")}
        </Link>
      </nav>
    </aside>
  );
}
