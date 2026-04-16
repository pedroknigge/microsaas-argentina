"use client";

import { useTransition, useState } from "react";
import { useTranslations } from "next-intl";
import { cancelUserSubscription } from "@/actions/subscription";
import { useRouter } from "@/i18n/navigation";

export function CancelSubscriptionButton() {
  const t = useTranslations("billing");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);

  function handleCancel() {
    startTransition(async () => {
      const result = await cancelUserSubscription();
      if (result.success) {
        setConfirming(false);
        router.refresh();
      }
    });
  }

  if (!confirming) {
    return (
      <button
        onClick={() => setConfirming(true)}
        className="border-destructive/30 text-destructive hover:bg-destructive/10 inline-flex h-9 items-center rounded-md border px-4 text-sm font-medium"
      >
        {t("cancelSubscription")}
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-muted-foreground text-sm">¿Estás seguro?</span>
      <button
        onClick={handleCancel}
        disabled={pending}
        className="bg-destructive text-destructive-foreground hover:bg-destructive/90 inline-flex h-9 items-center rounded-md px-4 text-sm font-medium disabled:opacity-50"
      >
        {pending ? "..." : "Sí, cancelar"}
      </button>
      <button
        onClick={() => setConfirming(false)}
        className="hover:bg-accent inline-flex h-9 items-center rounded-md border px-4 text-sm font-medium"
      >
        No
      </button>
    </div>
  );
}
