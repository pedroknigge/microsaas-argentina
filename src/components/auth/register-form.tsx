"use client";

import { useTranslations } from "next-intl";
import { useFormStatus } from "react-dom";
import { useState } from "react";
import { register } from "@/actions/auth";
import { Link } from "@/i18n/navigation";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="bg-primary text-primary-foreground hover:bg-primary/90 h-10 rounded-md text-sm font-medium disabled:opacity-50"
    >
      {pending ? "..." : label}
    </button>
  );
}

export function RegisterForm({ plan, yearly }: { plan?: string; yearly?: string }) {
  const t = useTranslations("auth.register");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setError(null);
    const result = await register(formData);
    if (!result.success) {
      setError(result.error);
      return;
    }
    const redirectTo = (result as { redirectTo?: string }).redirectTo;
    if (redirectTo) {
      window.location.href = redirectTo;
    }
  }

  return (
    <form action={handleSubmit} className="flex flex-col gap-4">
      {plan && <input type="hidden" name="plan" value={plan} />}
      {yearly && <input type="hidden" name="yearly" value={yearly} />}
      {error && (
        <div className="bg-destructive/10 text-destructive rounded-md p-3 text-sm">{error}</div>
      )}
      <div className="flex flex-col gap-2">
        <label htmlFor="fullName" className="text-sm font-medium">
          {t("fullName")}
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          className="h-10 rounded-md border bg-transparent px-3 text-sm"
        />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="text-sm font-medium">
          {t("email")}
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
      <div className="flex flex-col gap-2">
        <label htmlFor="password" className="text-sm font-medium">
          {t("password")}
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
      <SubmitButton label={t("submit")} />
      <div className="text-center text-sm">
        <Link href="/login" className="text-muted-foreground hover:text-foreground">
          {t("hasAccount")} {t("login")}
        </Link>
      </div>
    </form>
  );
}
