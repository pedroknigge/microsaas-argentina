# MicroSaaS Boilerplate

## Stack

- Next.js 15 (App Router + Server Components)
- Supabase (Auth, Postgres, Storage, RLS)
- Drizzle ORM
- Tailwind CSS + shadcn/ui
- MercadoPago (payments + subscriptions)
- dcouplr (domain logic kernel)
- next-intl (i18n: es/en, default es-AR)
- Resend (transactional emails)
- Vercel (deploy)

## Commands

- `npm run dev` — start dev server
- `npm run build` — production build
- `npm run lint` — ESLint
- `npm run db:push` — push Drizzle schema to Supabase
- `npm run db:generate` — generate migrations
- `npm run db:studio` — open Drizzle Studio

## Architecture

- `src/app/[locale]/` — App Router with next-intl path-prefix routing
- `src/actions/` — Server Actions (auth, subscription, profile)
- `src/db/schema/` — Drizzle schema (profiles, plans, subscriptions, payments)
- `src/domain/` — dcouplr kernel (events, sagas, policies, dependencies)
- `src/lib/supabase/` — 3 clients (browser, server, admin)
- `src/lib/mercadopago/` — MP SDK wrappers (preferences, subscriptions, webhook)
- `src/lib/resend/` — email client + React templates
- `src/i18n/` — routing, request config, typed navigation
- `messages/` — es.json, en.json translations
- `middleware.ts` — Supabase auth refresh + next-intl routing
