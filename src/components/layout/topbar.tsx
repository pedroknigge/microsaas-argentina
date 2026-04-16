"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import { MobileSidebar } from "@/components/layout/mobile-sidebar";
import { LogOut, Menu } from "lucide-react";
import { logout } from "@/actions/auth";

export function Topbar() {
  const t = useTranslations("nav");
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="flex h-14 items-center justify-between border-b px-6">
        <button
          onClick={() => setMobileOpen(true)}
          className="text-muted-foreground hover:text-foreground md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden md:block" />
        <div className="flex items-center gap-4">
          <LocaleSwitcher />
          <form action={logout}>
            <button
              type="submit"
              className="text-muted-foreground hover:text-foreground flex items-center gap-2 text-sm"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">{t("logout")}</span>
            </button>
          </form>
        </div>
      </header>
      <MobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  );
}
