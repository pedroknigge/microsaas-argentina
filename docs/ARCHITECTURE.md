# MicroSaaS — Architecture

## Stack

- **Next.js 15** (App Router + Server Components + Server Actions)
- **Supabase**: Auth, Postgres, Storage, RLS
- **Drizzle ORM** + `drizzle-kit`
- **MercadoPago** (checkout + subscriptions + webhook)
- **Resend** + React email templates
- **@react-pdf/renderer** para facturas
- **dcouplr** event bus + saga orchestrator (liviano, custom en `src/domain/sagas/orchestrator.ts`)
- **next-intl** (es-AR default, en)
- **Vercel** (deploy + cron)

## Layout

```
src/
├── app/[locale]/       # rutas
│   ├── (auth)/         # login, registro, reset, 2fa, magic-link
│   ├── (dashboard)/    # inicio, configuracion, facturacion
│   ├── (admin)/        # usuarios, planes, pagos, suscripciones, observabilidad
│   └── (marketing)/    # landing + /precios
├── app/api/
│   ├── auth/callback   # OAuth + magic link + email confirm
│   ├── webhooks/       # MercadoPago
│   └── cron/           # sync de suscripciones (cada 6h)
├── actions/            # server actions (auth, admin, subscription, profile, observability)
├── db/schema/          # Drizzle: profiles, plans, subscriptions, payments, webhook_events
├── domain/
│   ├── event-bus.ts    # pub/sub
│   ├── events/types.ts # tipos de eventos
│   ├── sagas/          # orchestrator + subscription-lifecycle
│   └── handlers/       # event handlers
├── lib/
│   ├── supabase/       # browser, server, admin clients
│   ├── mercadopago/    # preferences, subscriptions, webhook, refunds
│   ├── resend/         # client + templates + send
│   ├── invoices/       # PDF + AFIP stub
│   ├── logger.ts       # structured logs
│   └── validation.ts   # zod schemas
└── middleware.ts       # auth refresh + i18n + MFA gate + security headers
```

## Flujo de checkout + webhook

```
Usuario           Next.js              MercadoPago          Postgres
  │                  │                       │                  │
  │── selectPlan ──→ │                       │                  │
  │                  │── createPreference ──→│                  │
  │                  │←──── initPoint ───────│                  │
  │←── redirect ─────│                       │                  │
  │────── paga en MP ─────────────────────→  │                  │
  │                  │                       │── webhook ───→   │
  │                  │← POST /api/webhooks   │                  │
  │                  │── runPaymentActivationSaga ─→            │
  │                  │  • RecordPayment ──────────────────────→ │
  │                  │  • ActivateSubscription ───────────────→ │
  │                  │  • GenerateInvoice (PDF → Storage) ────→ │
  │                  │  • EmitEvents                            │
  │                  │  • SendReceipt (Resend)                  │
  │                  │← status=processed ────────────────────── │
```

Cada paso de la saga tiene compensación. Si `ActivateSubscription` falla, se borra el `Payment` que quedó huérfano. Si `SendReceipt` falla, los pasos anteriores NO se compensan — el pago es válido, solo se loggea.

## Idempotency del webhook

- `webhook_events.provider_event_id` es UNIQUE.
- Cada evento se inserta PRIMERO como `status='processing'`; duplicados devuelven 200 sin reprocesar.
- Si la saga falla, el evento queda en `status='failed'` con `last_error`. Admin puede reintentar via `replayWebhook(id)`.
- MercadoPago reintenta automáticamente ante 5xx.

## RLS

- `profiles`: user puede leer/editar el suyo; admin puede leer todos.
- `subscriptions`, `payments`: user puede leer las suyas; admin puede leer todas.
- `plans`: cualquiera lee planes activos (public).
- `webhook_events`: solo service_role.

Server actions que modifican datos sensibles usan `createAdminClient()` (service_role) y verifican `requireAdmin()` primero.

## Auth & sesiones

- Email/password + magic link + phone OTP.
- 2FA opcional (TOTP via Supabase MFA).
- Middleware chequea AAL: si user tiene factor enrolled y sesión es `aal1`, redirect a `/login/2fa`.
- Sesiones en cookies httpOnly (Supabase SSR).

## Observabilidad

- `logger` estructura JSON en producción (Axiom/Sentry-ready).
- `log-store` en memoria para admin viewer (no persiste).
- `correlationId` inyectado en el webhook y propagado por la saga.

## Cron jobs

- `/api/cron/sync-subscriptions` cada 6h: consulta MP para sincronizar estado de preapprovals (catch-all para webhooks perdidos).

## Deploy

- Vercel auto-deploy en push a `main`.
- Env vars: ver `.env.example`.
- Migrations: `npm run db:push` desde local (Supabase hosted). Futuro: migrations gated in CI.
