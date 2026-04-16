"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useFormStatus } from "react-dom";
import { login, loginWithMagicLink } from "@/actions/auth";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type Tab = "password" | "magic";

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

export function LoginForm() {
  const t = useTranslations("auth.login");
  const [tab, setTab] = useState<Tab>("password");
  const [error, setError] = useState<string | null>(null);
  const [magicSent, setMagicSent] = useState(false);

  async function handleLogin(formData: FormData) {
    setError(null);
    const result = await login(formData);
    if (!result.success) {
      setError(result.error);
      return;
    }
    const redirectTo = (result as { redirectTo?: string }).redirectTo;
    if (redirectTo) {
      window.location.href = redirectTo;
    }
  }

  async function handleMagicLink(formData: FormData) {
    setError(null);
    const result = await loginWithMagicLink(formData);
    if (!result.success) {
      setError(result.error);
      return;
    }
    setMagicSent(true);
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Tabs */}
      <div className="flex rounded-md border">
        <button
          type="button"
          onClick={() => {
            setTab("password");
            setMagicSent(false);
            setError(null);
          }}
          className={cn(
            "flex-1 py-2 text-sm font-medium transition-colors",
            tab === "password"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {t("submit")}
        </button>
        <button
          type="button"
          onClick={() => {
            setTab("magic");
            setError(null);
          }}
          className={cn(
            "flex-1 py-2 text-sm font-medium transition-colors",
            tab === "magic"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {t("magicLink")}
        </button>
      </div>

      {error && (
        <div className="bg-destructive/10 text-destructive rounded-md p-3 text-sm">{error}</div>
      )}

      {/* Password form */}
      {tab === "password" && (
        <form action={handleLogin} className="flex flex-col gap-4">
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
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="text-sm font-medium">
                {t("password")}
              </label>
              <Link
                href="/reset-password"
                className="text-muted-foreground hover:text-foreground text-xs"
              >
                {t("forgotPassword")}
              </Link>
            </div>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="h-10 rounded-md border bg-transparent px-3 text-sm"
            />
          </div>
          <SubmitButton label={t("submit")} />
          <div className="text-center text-sm">
            <Link href="/registro" className="text-muted-foreground hover:text-foreground">
              {t("noAccount")} {t("register")}
            </Link>
          </div>
        </form>
      )}

      {/* Magic link form */}
      {tab === "magic" && (
        <>
          {magicSent ? (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <div className="rounded-full bg-green-50 p-3">
                <svg
                  className="h-6 w-6 text-green-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <p className="text-sm font-medium">{t("magicLinkSent")}</p>
              <p className="text-muted-foreground text-xs">{t("magicLinkSentDescription")}</p>
              <button
                type="button"
                onClick={() => setMagicSent(false)}
                className="text-primary mt-2 text-xs hover:underline"
              >
                {t("tryAgain")}
              </button>
            </div>
          ) : (
            <form action={handleMagicLink} className="flex flex-col gap-4">
              <p className="text-muted-foreground text-sm">{t("magicLinkDescription")}</p>
              <div className="flex flex-col gap-2">
                <label htmlFor="magic-email" className="text-sm font-medium">
                  {t("email")}
                </label>
                <input
                  id="magic-email"
                  name="email"
                  type="email"
                  required
                  className="h-10 rounded-md border bg-transparent px-3 text-sm"
                  placeholder="tu@email.com"
                />
              </div>
              <SubmitButton label={t("sendMagicLink")} />
              <div className="text-center text-sm">
                <Link href="/registro" className="text-muted-foreground hover:text-foreground">
                  {t("noAccount")} {t("register")}
                </Link>
              </div>
            </form>
          )}
        </>
      )}
    </div>
  );
}
