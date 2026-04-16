import type { Pathnames } from "@/i18n/routing";

export interface NavItem {
  href: Pathnames;
  labelKey: string;
}

export const marketingNav: NavItem[] = [{ href: "/precios", labelKey: "nav.pricing" }];

export const dashboardNav: NavItem[] = [
  { href: "/inicio", labelKey: "nav.dashboard" },
  { href: "/facturacion", labelKey: "nav.billing" },
  { href: "/configuracion", labelKey: "nav.settings" },
];

export const adminNav: NavItem[] = [
  { href: "/admin", labelKey: "admin.nav.dashboard" },
  { href: "/admin/usuarios", labelKey: "admin.nav.users" },
  { href: "/admin/planes", labelKey: "admin.nav.plans" },
  { href: "/admin/suscripciones", labelKey: "admin.nav.subscriptions" },
  { href: "/admin/pagos", labelKey: "admin.nav.payments" },
  { href: "/admin/observabilidad", labelKey: "admin.nav.observability" },
];
