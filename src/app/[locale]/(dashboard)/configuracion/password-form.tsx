"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { updatePassword } from "@/actions/auth";

export function PasswordForm() {
  const t = useTranslations("settings");

  const [state, formAction, isPending] = useActionState(
    async (_prev: { success?: boolean; error?: string } | null, formData: FormData) => {
      const result = await updatePassword(formData);
      if (!result.success) return { error: result.error };
      return { success: true };
    },
    null
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {state?.success && (
        <div className="rounded-md bg-green-50 p-3 text-sm text-green-700">
          {t("passwordChanged")}
        </div>
      )}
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
        className="bg-primary text-primary-foreground hover:bg-primary/90 h-10 w-fit rounded-md px-6 text-sm font-medium disabled:opacity-50"
      >
        {isPending ? "..." : t("save")}
      </button>
    </form>
  );
}
