"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";

export function Navbar() {
  const t = useTranslations("nav");

  return (
    <header className="bg-background/95 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 w-full border-b backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-bold">
          MiSaaS
        </Link>
        <nav className="flex items-center gap-4">
          <Link href="/precios" className="text-muted-foreground hover:text-foreground text-sm">
            {t("pricing")}
          </Link>
          <LocaleSwitcher />
          <Link href="/login" className="text-muted-foreground hover:text-foreground text-sm">
            {t("login")}
          </Link>
          <Link
            href="/registro"
            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-9 items-center justify-center rounded-md px-4 text-sm font-medium"
          >
            {t("register")}
          </Link>
        </nav>
      </div>
    </header>
  );
}
