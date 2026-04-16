"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { resendVerificationEmail } from "@/actions/auth";
import { Link } from "@/i18n/navigation";
import { Mail } from "lucide-react";

export default function VerifyEmailPage() {
  const t = useTranslations("auth.verifyEmail");
  const [state, formAction, isPending] = useActionState(
    async (_prev: { sent?: boolean; error?: string } | null, formData: FormData) => {
      const result = await resendVerificationEmail(formData);
      if (!result.success) return { error: result.error };
      return { sent: true };
    },
    null
  );

  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <div className="bg-primary/10 rounded-full p-4">
        <Mail className="text-primary h-8 w-8" />
      </div>
      <div>
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <p className="text-muted-foreground mt-2 text-sm">{t("description")}</p>
      </div>

      {state?.sent && (
        <div className="rounded-md bg-green-50 p-3 text-sm text-green-700">{t("resent")}</div>
      )}
      {state?.error && (
        <div className="bg-destructive/10 text-destructive rounded-md p-3 text-sm">
          {state.error}
        </div>
      )}

      <form action={formAction} className="w-full max-w-xs">
        <input
          name="email"
          type="email"
          placeholder="tu@email.com"
          required
          className="mb-3 h-10 w-full rounded-md border bg-transparent px-3 text-sm"
        />
        <button
          type="submit"
          disabled={isPending}
          className="hover:bg-accent h-10 w-full rounded-md border text-sm font-medium disabled:opacity-50"
        >
          {isPending ? "..." : t("resend")}
        </button>
      </form>

      <Link href="/login" className="text-muted-foreground hover:text-foreground text-sm">
        {t("backToLogin")}
      </Link>
    </div>
  );
}
