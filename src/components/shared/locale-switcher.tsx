"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

export function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  function onChange(newLocale: string) {
    router.replace(pathname, { locale: newLocale as Locale });
  }

  return (
    <select
      value={locale}
      onChange={(e) => onChange(e.target.value)}
      className="h-8 rounded-md border bg-transparent px-2 text-xs"
    >
      {routing.locales.map((loc) => (
        <option key={loc} value={loc}>
          {loc === "es" ? "ES" : "EN"}
        </option>
      ))}
    </select>
  );
}
