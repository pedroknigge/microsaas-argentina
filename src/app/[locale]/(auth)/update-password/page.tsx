"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { updatePassword } from "@/actions/auth";
import { Link } from "@/i18n/navigation";

export default function UpdatePasswordPage() {
  const t = useTranslations("auth.updatePassword");
  const [done, setDone] = useState(false);
  const [state, formAction, isPending] = useActionState(
    async (_prev: { error?: string } | null, formData: FormData) => {
      const result = await updatePassword(formData);
      if (!result.success) return { error: result.error };
      setDone(true);
      return null;
    },
    null
  );

  if (done) {
    return (
      <div className="flex flex-col gap-4 text-center">
        <h1 className="text-2xl font-bold">{t("successTitle")}</h1>
        <p className="text-muted-foreground text-sm">{t("successDescription")}</p>
        <Link
          href="/login"
          className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-10 items-center justify-center rounded-md px-6 text-sm font-medium"
        >
          {t("goToLogin")}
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
          <label htmlFor="password" className="text-sm font-medium">
            {t("newPassword")}
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            className="h-10 rounded-md border bg-transparent px-3 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-10 rounded-md text-sm font-medium disabled:opacity-50"
        >
          {isPending ? "..." : t("submit")}
        </button>
      </form>
    </div>
  );
}
