"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { challengeMFA } from "@/actions/auth";

export function MfaChallengeForm({ redirectTo }: { redirectTo: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(formData: FormData) {
    setError(null);
    formData.set("redirectTo", redirectTo);
    startTransition(async () => {
      const result = await challengeMFA(formData);
      if (result.success) {
        router.push(result.redirectTo || "/inicio");
        router.refresh();
      } else {
        setError(result.error || "Código inválido");
      }
    });
  }

  return (
    <form action={onSubmit} className="flex flex-col gap-4">
      <input
        name="code"
        type="text"
        required
        placeholder="123456"
        maxLength={6}
        inputMode="numeric"
        autoFocus
        className="rounded border px-3 py-2 text-center text-xl tracking-widest"
      />
      <button
        type="submit"
        disabled={isPending}
        className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        {isPending ? "Verificando..." : "Verificar"}
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  );
}
