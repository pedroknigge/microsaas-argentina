#!/bin/bash
set -e

echo ""
echo "🚀 MiSaaS Boilerplate — Setup Inicial"
echo "======================================="
echo ""

# ── Check Node.js ────────────────────────────────────
if ! command -v node &> /dev/null; then
  echo "❌ Node.js no está instalado. Instalalo desde https://nodejs.org (v18+)"
  exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
  echo "❌ Se requiere Node.js 18+. Versión actual: $(node -v)"
  exit 1
fi
echo "✅ Node.js $(node -v)"

# ── Check npm ────────────────────────────────────────
if ! command -v npm &> /dev/null; then
  echo "❌ npm no está instalado."
  exit 1
fi
echo "✅ npm $(npm -v)"

# ── Install dependencies ─────────────────────────────
echo ""
echo "📦 Instalando dependencias..."
npm install

# ── Setup env ────────────────────────────────────────
if [ ! -f .env.local ]; then
  echo ""
  echo "📝 Creando .env.local desde .env.example..."
  cp .env.example .env.local
  echo "⚠️  Editá .env.local con tus credenciales reales antes de continuar."
  echo "   Necesitás:"
  echo "   - Supabase: URL, anon key, service role key"
  echo "   - Database: URLs de conexión (pooler + direct)"
  echo "   - MercadoPago: access token, webhook secret, public key"
  echo "   - Resend: API key y email de origen"
  echo ""
  echo "   Abrí .env.local en tu editor y completá los valores."
  echo ""
  read -p "   Presioná Enter cuando hayas configurado .env.local..."
else
  echo "✅ .env.local ya existe"
fi

# ── Validate env ─────────────────────────────────────
echo ""
echo "🔍 Validando variables de entorno..."
node scripts/validate-env.js
if [ $? -ne 0 ]; then
  echo "❌ Faltan variables de entorno. Revisá .env.local"
  exit 1
fi

# ── Setup Husky ──────────────────────────────────────
echo ""
echo "🐶 Configurando Husky (git hooks)..."
npx husky init 2>/dev/null || true
echo '#!/bin/sh
npx lint-staged' > .husky/pre-commit
chmod +x .husky/pre-commit
echo "✅ Pre-commit hook configurado"

# ── Push DB schema ───────────────────────────────────
echo ""
echo "🗄️  Aplicando schema a la base de datos..."
node scripts/migrate.js

# ── Seed data ────────────────────────────────────────
echo ""
echo "🌱 Sembrando datos iniciales (planes)..."
npx tsx scripts/seed.ts

# ── Supabase Storage ─────────────────────────────────
echo ""
echo "📁 Nota: Creá el bucket 'avatars' en Supabase Storage manualmente:"
echo "   1. Abrí tu proyecto en https://supabase.com/dashboard"
echo "   2. Andá a Storage → New bucket → 'avatars' → Public"
echo ""

# ── Build test ───────────────────────────────────────
echo ""
echo "🔨 Verificando que el proyecto compila..."
npm run build > /dev/null 2>&1
if [ $? -eq 0 ]; then
  echo "✅ Build exitoso"
else
  echo "⚠️  El build falló. Revisá los errores arriba."
fi

# ── Run tests ────────────────────────────────────────
echo ""
echo "🧪 Corriendo tests..."
npm test
if [ $? -eq 0 ]; then
  echo "✅ Tests pasaron"
else
  echo "⚠️  Algunos tests fallaron. Revisá los errores."
fi

# ── Done ─────────────────────────────────────────────
echo ""
echo "======================================="
echo "✅ ¡Setup completo!"
echo ""
echo "Próximos pasos:"
echo "  1. npm run dev        → Iniciar servidor de desarrollo"
echo "  2. npm run db:studio  → Ver base de datos"
echo "  3. Registrate en http://localhost:3000/registro"
echo "  4. Hacete admin: UPDATE profiles SET role = 'admin' WHERE id = '<tu-user-id>';"
echo ""
echo "📚 Más info en README.md"
echo ""
