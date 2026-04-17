import { type NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";
import { rateLimit } from "@/lib/rate-limit";

const intlMiddleware = createIntlMiddleware(routing);

const protectedPathSegments = [
  "/inicio",
  "/dashboard",
  "/configuracion",
  "/settings",
  "/facturacion",
  "/billing",
  "/admin",
];

function isProtectedPath(pathname: string): boolean {
  return protectedPathSegments.some((segment) => pathname.includes(segment));
}

function isAdminPath(pathname: string): boolean {
  return pathname.includes("/admin");
}

function isRateLimitedPath(pathname: string): boolean {
  return (
    pathname.includes("/login") ||
    pathname.includes("/registro") ||
    pathname.includes("/register") ||
    pathname.includes("/reset-password") ||
    pathname.includes("/api/auth") ||
    pathname.includes("/api/webhooks")
  );
}

function createRedirect(
  url: string,
  request: NextRequest,
  cookieSource: NextResponse
): NextResponse {
  const response = NextResponse.redirect(new URL(url, request.url));
  cookieSource.cookies.getAll().forEach((cookie) => {
    response.cookies.set(cookie.name, cookie.value, cookie);
  });
  return addSecurityHeaders(response);
}

function addSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.headers.set(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.mercadopago.com https://api.resend.com; frame-src 'self' https://www.mercadopago.com.ar"
  );
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Rate limiting on sensitive paths
  if (isRateLimitedPath(pathname)) {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
    const key = `${ip}:${pathname}`;
    const result = rateLimit(key, 20, 60_000); // 20 requests per minute
    if (!result.success) {
      return addSecurityHeaders(NextResponse.json({ error: "Too many requests" }, { status: 429 }));
    }
  }

  // 1. Run next-intl middleware first
  const intlResponse = intlMiddleware(request);

  // 2. Create Supabase client
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return addSecurityHeaders(intlResponse);
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        cookiesToSet.forEach(({ name, value, options }) =>
          intlResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // 3. Refresh session
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 4. Protected routes
  if (isProtectedPath(pathname) && !user) {
    return createRedirect(`/login?redirect=${pathname}`, request, intlResponse);
  }

  // 4b. MFA challenge gate — if user enrolled MFA and hasn't passed challenge this session
  if (user && isProtectedPath(pathname) && !pathname.includes("/login/2fa")) {
    try {
      const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal && aal.currentLevel === "aal1" && aal.nextLevel === "aal2") {
        return createRedirect(`/login/2fa?redirect=${pathname}`, request, intlResponse);
      }
    } catch {
      // ignore — user simply has no factors
    }
  }

  // 5. Admin routes
  if (isAdminPath(pathname) && user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (!profile || profile.role !== "admin") {
      return createRedirect("/inicio", request, intlResponse);
    }
  }

  return addSecurityHeaders(intlResponse);
}

export const config = {
  matcher: ["/((?!_next|.*\\..*).*)"],
};
