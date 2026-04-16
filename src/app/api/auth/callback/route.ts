import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { logger } from "@/lib/logger";
import { sendWelcomeEmail } from "@/lib/resend/send";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/inicio";

  if (code) {
    const supabase = await createClient();
    const { error, data } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      // Check if this is a new user (profile created within last 2 minutes)
      try {
        const [profile] = await db
          .select({
            createdAt: profiles.createdAt,
            fullName: profiles.fullName,
            locale: profiles.locale,
          })
          .from(profiles)
          .where(eq(profiles.id, data.user.id))
          .limit(1);

        if (profile) {
          const isNew = Date.now() - profile.createdAt.getTime() < 2 * 60 * 1000;
          if (isNew) {
            await sendWelcomeEmail({
              to: data.user.email!,
              fullName: profile.fullName || undefined,
              locale: (profile.locale as "es" | "en") || "es",
            }).catch((err) => logger.error("Failed to send welcome email", { error: String(err) }));
          }
        }
      } catch (err) {
        logger.error("Error checking new user in callback", { error: String(err) });
      }

      return NextResponse.redirect(`${origin}${next}`);
    }

    if (error) {
      logger.warn("Auth callback error", { error: error.message });
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
