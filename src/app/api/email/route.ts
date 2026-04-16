import { NextResponse } from "next/server";
import { getResend } from "@/lib/resend/client";
import { WelcomeEmail, getWelcomeSubject } from "@/lib/resend/templates/welcome";

// Internal-only endpoint for sending emails via server actions or domain events.
// Protect this in production (e.g., check for a shared secret header).

export async function POST(request: Request) {
  try {
    const { type, to, data } = await request.json();

    const fromEmail = process.env.RESEND_FROM_EMAIL || "noreply@tudominio.com";

    if (type === "welcome") {
      const { data: result, error } = await getResend().emails.send({
        from: fromEmail,
        to,
        subject: getWelcomeSubject(data?.locale),
        react: WelcomeEmail({
          fullName: data?.fullName,
          locale: data?.locale,
        }),
      });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      return NextResponse.json({ success: true, id: result?.id });
    }

    return NextResponse.json({ error: "Unknown email type" }, { status: 400 });
  } catch (error) {
    console.error("Email send error:", error);
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }
}
