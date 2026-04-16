"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { resetPassword } from "@/actions/auth";
import { Link } from "@/i18n/navigation";

export default function ResetPasswordPage() {
  const t = useTranslations("auth.resetPassword");
  const [sent, setSent] = useState(false);
  const [state, formAction, isPending] = useActionState(
    async (_prev: { error?: string } | null, formData: FormData) => {
      const result = await resetPassword(formData);
      if (!result.success) return { error: result.error };
      setSent(true);
      return null;
    },
    null
  );

  if (sent) {
    return (
      <div className="flex flex-col gap-4 text-center">
        <h1 className="text-2xl font-bold">{t("checkEmailTitle")}</h1>
        <p className="text-muted-foreground text-sm">{t("checkEmailDescription")}</p>
        <Link href="/login" className="text-primary text-sm font-medium hover:underline">
          {t("backToLogin")}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <p className="text-muted-foreground mt-1 text-sm">{t("description")}</p>
      </div>
      <form action={formAction} className="flex flex-col gap-4">
        {state?.error && (
          <div className="bg-destructive/10 text-destructive rounded-md p-3 text-sm">
            {state.error}
          </div>
        )}
        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className="h-10 rounded-md border bg-transparent px-3 text-sm"
            placeholder="tu@email.com"
          />
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-10 rounded-md text-sm font-medium disabled:opacity-50"
        >
          {isPending ? "..." : t("submit")}
        </button>
        <Link
          href="/login"
          className="text-muted-foreground hover:text-foreground text-center text-sm"
        >
          {t("backToLogin")}
        </Link>
      </form>
    </div>
  );
}
