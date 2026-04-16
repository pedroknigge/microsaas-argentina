# MiSaaS — Boilerplate Micro-SaaS para Argentina

Boilerplate production-ready para lanzar un micro-SaaS en Argentina y LatAm. Solo agrega la logica de tu producto.

## Stack

- **Next.js 16** (App Router + Server Components + Server Actions)
- **Supabase** (Auth, Postgres, Storage, RLS)
- **Drizzle ORM** (type-safe SQL)
- **MercadoPago** (pagos en ARS, cuotas, webhooks)
- **Resend** (emails transaccionales con templates React)
- **dcouplr** (domain kernel + event bus)
- **next-intl** (i18n: es-AR / en)
- **Tailwind CSS 4** + componentes propios
- **Vitest** + **Playwright** (testing)

## Setup rapido

```bash
git clone https://github.com/pedroknigge/microsaas-argentina.git
cd microsaas-argentina
npm run setup
```

El script de setup:

1. Instala dependencias
2. Crea `.env.local` desde `.env.example`
3. Valida variables de entorno
4. Configura Husky (pre-commit hooks)
5. Aplica migraciones a la DB (tablas + RLS + triggers)
6. Siembra planes iniciales (free, pro, enterprise)
7. Verifica build y tests

### Setup manual

```bash
npm install
cp .env.example .env.local    # Editar con tus credenciales
node scripts/migrate.js        # Crear tablas + RLS + triggers
npx tsx scripts/seed.ts        # Sembrar planes
npm run dev                    # http://localhost:3000
```

## Que incluye

### Auth completa (Supabase)

- Sign up / login con email + password
- Magic link (sin password)
- Phone auth (OTP via SMS)
- Password reset (email + UI de nueva password)
- Email verification con reenvio
- 2FA / TOTP (QR code, Google Authenticator)
- Protected routes + middleware
- Session management (Server + Client)
- RLS policies (users only see their own data)

### User lifecycle

- Perfil completo (nombre, telefono, avatar upload via Storage)
- Settings page con 6 secciones: perfil, password, preferencias, datos fiscales, 2FA, danger zone
- Onboarding checklist (completar perfil, elegir plan, datos de facturacion)
- Delete account (cancela MP, borra todo, limpia auth)
- Impersonation para admin (login como cualquier usuario)
- Cleanup de profiles huerfanos

### Billing & Subscriptions (MercadoPago)

- Checkout flow (one-time payments)
- Upgrade / downgrade / cancel / pause / resume
- Webhook handler seguro (HMAC SHA256) + idempotency (unique constraint)
- IVA 21% automatico (netAmount + ivaAmount en cada pago)
- Campos fiscales: CUIT, razon social, condicion IVA, direccion fiscal
- Billing history con tabla de pagos
- Payment receipts via email (Resend)
- Sync job (cron endpoint para reconciliar estado con MP)
- Soporte de cuotas (hasta 12 segun plan)

### Dashboard

- Layout con sidebar + mobile hamburger menu
- Protected routes
- Placeholder "Tu producto va aca" para agregar tu logica
- Onboarding checklist integrado

### Landing / Marketing

- Hero section responsive
- 3 feature cards
- Testimonials section
- FAQ accordion
- Pricing page con toggle mensual/anual
- SEO: sitemap.xml, robots.txt, OG images dinamicas
- Metadata OpenGraph + Twitter Cards
- Navbar inteligente (detecta si estas logueado)

### Admin Panel

- Dashboard con KPIs (usuarios, suscripciones, ingresos, pagos)
- CRUD de usuarios (cambiar rol, impersonar)
- CRUD de planes (crear, editar, activar/desactivar)
- Listado de suscripciones y pagos
- **Observabilidad**: logs en tiempo real, errores, domain events, diagrama Mermaid de la arquitectura

### Emails (Resend templates)

- Welcome (al verificar email)
- Payment receipt (al aprobar pago via webhook)
- Subscription changed (al cambiar plan)
- Subscription cancelled (al cancelar)
- Todos bilingues (es/en)

### Domain Kernel (dcouplr)

- Event bus con pub/sub
- Domain events: User.Registered, Subscription.Created, Payment.Approved, etc.
- Event handlers que actualizan onboarding automaticamente
- Dependency injection declarations
- Subscription lifecycle saga (structure)
- Observable desde el admin panel

### Seguridad

- Rate limiting en rutas criticas (20 req/min)
- Security headers: X-Frame-Options, CSP, Referrer-Policy, Permissions-Policy
- Webhook signature verification (HMAC SHA256)
- RLS en todas las tablas
- Admin role check en middleware
- Zod validation en todas las server actions

### DX

- TypeScript estricto
- ESLint + Prettier + Husky + lint-staged
- Vitest (91 tests) + Playwright (E2E)
- Seed script + Migration script
- Structured logging con log store
- Error boundaries en cada route group
- `.env.example` completo con validador

## Scripts

```bash
npm run dev              # Dev server (http://localhost:3000)
npm run build            # Production build
npm run setup            # Setup completo primera vez
npm run db:migrate       # Aplicar migraciones SQL
npm run db:seed          # Sembrar planes
npm run db:studio        # Drizzle Studio (explorar DB)
npm run validate-env     # Validar variables de entorno
npm run test             # Vitest (unit tests)
npm run test:e2e         # Playwright (E2E tests)
npm run lint             # ESLint
npm run format           # Prettier
```

## Estructura

```
src/
  app/[locale]/           # App Router con i18n
    (auth)/               # Login, registro, reset, verify, update password
    (dashboard)/          # Inicio, facturacion, configuracion
    (marketing)/          # Precios
    (admin)/admin/        # Admin panel + observabilidad
  actions/                # Server Actions (auth, subscription, profile, admin, observability)
  components/             # React components (layout, auth, admin, marketing, shared)
  config/                 # Site, plans, navigation
  db/schema/              # Drizzle schema (profiles, plans, subscriptions, payments)
  domain/                 # dcouplr kernel (events, handlers, saga, policies, event-bus)
  hooks/                  # useUser, useSubscription
  i18n/                   # Routing, request config, navigation
  lib/                    # Supabase clients, MercadoPago, Resend, logger, rate-limit, validation
messages/                 # es.json, en.json
scripts/                  # setup.sh, migrate.js, seed.ts, validate-env.js
e2e/                      # Playwright tests
```

## Variables de entorno

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Database
DATABASE_URL=              # Transaction-mode pooler
DATABASE_URL_DIRECT=       # Direct connection (para migraciones)

# MercadoPago
MERCADOPAGO_ACCESS_TOKEN=
MERCADOPAGO_WEBHOOK_SECRET=
NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY=

# Resend
RESEND_API_KEY=
RESEND_FROM_EMAIL=

# App
NEXT_PUBLIC_APP_URL=       # Tu dominio en produccion
NEXT_PUBLIC_APP_NAME=      # Nombre de tu SaaS

# Opcional
LOG_LEVEL=debug
CRON_SECRET=               # Para el endpoint de sync
```

## Hacerte admin

Despues de registrarte, correr en la DB:

```sql
UPDATE profiles SET role = 'admin' WHERE id = '<tu-user-id>';
```

## Licencia

MIT
