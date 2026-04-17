"use client";

import { useState, useTransition } from "react";
import { loginWithMagicLink } from "@/actions/auth";

export function MagicLinkForm() {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function onSubmit(formData: FormData) {
    setMessage(null);
    startTransition(async () => {
      const result = await loginWithMagicLink(formData);
      if (result.success) {
        setMessage({ type: "success", text: "Revisá tu email para el link de acceso." });
      } else {
        setMessage({ type: "error", text: result.error || "Error" });
      }
    });
  }

  return (
    <form action={onSubmit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm">
        Email
        <input
          type="email"
          name="email"
          required
          className="rounded border px-3 py-2"
          placeholder="tu@email.com"
        />
      </label>
      <button
        type="submit"
        disabled={isPending}
        className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        {isPending ? "Enviando..." : "Enviar magic link"}
      </button>
      {message && (
        <p className={message.type === "error" ? "text-red-600" : "text-green-600"}>
          {message.text}
        </p>
      )}
    </form>
  );
}
