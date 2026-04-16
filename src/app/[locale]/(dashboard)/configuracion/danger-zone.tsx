"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { deleteAccount } from "@/actions/profile";
import { useRouter } from "@/i18n/navigation";

export function DangerZone() {
  const t = useTranslations("settings");
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setLoading(true);
    setError(null);
    const result = await deleteAccount();
    setLoading(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    router.push("/login");
  }

  return (
    <div className="flex flex-col gap-3">
      {error && (
        <div className="bg-destructive/10 text-destructive rounded-md p-3 text-sm">{error}</div>
      )}
      <p className="text-muted-foreground text-sm">{t("deleteAccountWarning")}</p>
      {!confirming ? (
        <button
          onClick={() => setConfirming(true)}
          className="border-destructive text-destructive hover:bg-destructive/10 h-10 w-fit rounded-md border px-4 text-sm font-medium"
        >
          {t("deleteAccount")}
        </button>
      ) : (
        <div className="flex items-center gap-3">
          <button
            onClick={handleDelete}
            disabled={loading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90 h-10 rounded-md px-4 text-sm font-medium disabled:opacity-50"
          >
            {loading ? "..." : t("confirmDelete")}
          </button>
          <button
            onClick={() => setConfirming(false)}
            className="hover:bg-accent h-10 rounded-md border px-4 text-sm font-medium"
          >
            {t("cancel")}
          </button>
        </div>
      )}
    </div>
  );
}
