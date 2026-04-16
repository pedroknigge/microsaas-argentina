export const siteConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME || "MiSaaS",
  description: "Tu micro-SaaS listo para Argentina y LatAm",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  locale: "es-AR",
  currency: "ARS",
  timezone: "America/Argentina/Buenos_Aires",
} as const;
