"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { updatePreferences } from "@/actions/profile";

const timezones = [
  "America/Argentina/Buenos_Aires",
  "America/Argentina/Cordoba",
  "America/Argentina/Mendoza",
  "America/Montevideo",
  "America/Santiago",
  "America/Sao_Paulo",
  "America/Bogota",
  "America/Mexico_City",
  "America/New_York",
  "UTC",
];

export function PreferencesForm({
  currentLocale,
  currentTimezone,
}: {
  currentLocale: string;
  currentTimezone: string;
}) {
  const t = useTranslations("settings");

  const [state, formAction, isPending] = useActionState(
    async (_prev: { success?: boolean; error?: string } | null, formData: FormData) => {
      const result = await updatePreferences(formData);
      if (!result.success) return { error: result.error };
      return { success: true };
    },
    null
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {state?.success && (
        <div className="rounded-md bg-green-50 p-3 text-sm text-green-700">{t("saveSuccess")}</div>
      )}
      {state?.error && (
        <div className="bg-destructive/10 text-destructive rounded-md p-3 text-sm">
          {state.error}
        </div>
      )}
      <div className="flex flex-col gap-2">
        <label htmlFor="locale" className="text-sm font-medium">
          {t("language")}
        </label>
        <select
          id="locale"
          name="locale"
          defaultValue={currentLocale}
          className="h-10 rounded-md border bg-transparent px-3 text-sm"
        >
          <option value="es">Español</option>
          <option value="en">English</option>
        </select>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="timezone" className="text-sm font-medium">
          {t("timezone")}
        </label>
        <select
          id="timezone"
          name="timezone"
          defaultValue={currentTimezone}
          className="h-10 rounded-md border bg-transparent px-3 text-sm"
        >
          {timezones.map((tz) => (
            <option key={tz} value={tz}>
              {tz.replace(/_/g, " ")}
            </option>
          ))}
        </select>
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
