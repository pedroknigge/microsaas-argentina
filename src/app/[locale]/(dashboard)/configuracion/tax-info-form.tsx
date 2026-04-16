"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { updateTaxInfo } from "@/actions/profile";
import type { profiles } from "@/db/schema";

type Profile = typeof profiles.$inferSelect | null;

export function TaxInfoForm({ profile }: { profile: Profile }) {
  const t = useTranslations("settings");

  const [state, formAction, isPending] = useActionState(
    async (_prev: { success?: boolean; error?: string } | null, formData: FormData) => {
      const result = await updateTaxInfo(formData);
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
        <label htmlFor="cuit" className="text-sm font-medium">
          CUIT
        </label>
        <input
          id="cuit"
          name="cuit"
          defaultValue={profile?.cuit || ""}
          className="h-10 rounded-md border bg-transparent px-3 text-sm"
          placeholder="20-12345678-9"
        />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="razonSocial" className="text-sm font-medium">
          {t("businessName")}
        </label>
        <input
          id="razonSocial"
          name="razonSocial"
          defaultValue={profile?.razonSocial || ""}
          className="h-10 rounded-md border bg-transparent px-3 text-sm"
        />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="condicionIva" className="text-sm font-medium">
          {t("taxCondition")}
        </label>
        <select
          id="condicionIva"
          name="condicionIva"
          defaultValue={profile?.condicionIva || ""}
          className="h-10 rounded-md border bg-transparent px-3 text-sm"
        >
          <option value="">—</option>
          <option value="responsable_inscripto">Responsable Inscripto</option>
          <option value="monotributista">Monotributista</option>
          <option value="consumidor_final">Consumidor Final</option>
          <option value="exento">Exento</option>
        </select>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="direccionFiscal" className="text-sm font-medium">
          {t("taxAddress")}
        </label>
        <input
          id="direccionFiscal"
          name="direccionFiscal"
          defaultValue={profile?.direccionFiscal || ""}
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
