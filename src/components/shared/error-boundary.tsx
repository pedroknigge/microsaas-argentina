"use client";

import { useTranslations } from "next-intl";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("common");

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="bg-destructive/10 rounded-full p-4">
        <svg
          className="text-destructive h-8 w-8"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
          />
        </svg>
      </div>
      <h2 className="text-xl font-semibold">{t("error")}</h2>
      <p className="text-muted-foreground max-w-md text-sm">
        {error.message || "Algo salió mal. Intentá de nuevo."}
      </p>
      <button
        onClick={reset}
        className="bg-primary text-primary-foreground hover:bg-primary/90 mt-2 inline-flex h-10 items-center rounded-md px-6 text-sm font-medium"
      >
        Reintentar
      </button>
    </div>
  );
}
