"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useUser } from "@/hooks/use-user";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";

export function MarketingNavbar() {
  const tNav = useTranslations("nav");
  const { user, loading } = useUser();

  return (
    <header className="bg-background/95 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 w-full border-b backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-bold">
          MiSaaS
        </Link>
        <nav className="flex items-center gap-4">
          <Link href="/precios" className="text-muted-foreground hover:text-foreground text-sm">
            {tNav("pricing")}
          </Link>
          <LocaleSwitcher />
          {loading ? (
            <div className="h-9 w-20" />
          ) : user ? (
            <Link
              href="/inicio"
              className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-9 items-center justify-center rounded-md px-4 text-sm font-medium"
            >
              {tNav("dashboard")}
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-muted-foreground hover:text-foreground text-sm">
                {tNav("login")}
              </Link>
              <Link
                href="/registro"
                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-9 items-center justify-center rounded-md px-4 text-sm font-medium"
              >
                {tNav("register")}
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
