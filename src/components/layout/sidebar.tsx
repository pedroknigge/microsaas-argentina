"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { dashboardNav } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, CreditCard, Settings } from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  "nav.dashboard": <LayoutDashboard className="h-4 w-4" />,
  "nav.billing": <CreditCard className="h-4 w-4" />,
  "nav.settings": <Settings className="h-4 w-4" />,
};

export function Sidebar() {
  const t = useTranslations();
  const pathname = usePathname();

  return (
    <aside className="bg-muted/30 hidden w-64 border-r md:block">
      <div className="flex h-14 items-center border-b px-6">
        <Link href="/inicio" className="text-lg font-bold">
          MiSaaS
        </Link>
      </div>
      <nav className="flex flex-col gap-1 p-4">
        {dashboardNav.map((item) => {
          const isActive = pathname === item.href;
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
      </nav>
    </aside>
  );
}
