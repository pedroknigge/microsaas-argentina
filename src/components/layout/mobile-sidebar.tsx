"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { dashboardNav } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, CreditCard, Settings, X } from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  "nav.dashboard": <LayoutDashboard className="h-4 w-4" />,
  "nav.billing": <CreditCard className="h-4 w-4" />,
  "nav.settings": <Settings className="h-4 w-4" />,
};

export function MobileSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations();
  const pathname = usePathname();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      {/* Panel */}
      <div className="bg-background fixed inset-y-0 left-0 w-64 shadow-lg">
        <div className="flex h-14 items-center justify-between border-b px-6">
          <Link href="/inicio" className="text-lg font-bold" onClick={onClose}>
            MiSaaS
          </Link>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex flex-col gap-1 p-4">
          {dashboardNav.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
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
      </div>
    </div>
  );
}
