import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["es", "en"],
  defaultLocale: "es",
  localePrefix: "as-needed",
  localeDetection: false,
  pathnames: {
    "/": "/",
    "/precios": {
      es: "/precios",
      en: "/pricing",
    },
    "/login": "/login",
    "/registro": {
      es: "/registro",
      en: "/register",
    },
    "/reset-password": "/reset-password",
    "/update-password": "/update-password",
    "/verify-email": "/verify-email",
    "/inicio": {
      es: "/inicio",
      en: "/dashboard",
    },
    "/configuracion": {
      es: "/configuracion",
      en: "/settings",
    },
    "/facturacion": {
      es: "/facturacion",
      en: "/billing",
    },
    "/admin": "/admin",
    "/admin/usuarios": {
      es: "/admin/usuarios",
      en: "/admin/users",
    },
    "/admin/planes": {
      es: "/admin/planes",
      en: "/admin/plans",
    },
    "/admin/suscripciones": {
      es: "/admin/suscripciones",
      en: "/admin/subscriptions",
    },
    "/admin/pagos": {
      es: "/admin/pagos",
      en: "/admin/payments",
    },
    "/admin/observabilidad": {
      es: "/admin/observabilidad",
      en: "/admin/observability",
    },
  },
});

export type Pathnames = keyof typeof routing.pathnames;
export type Locale = (typeof routing.locales)[number];
