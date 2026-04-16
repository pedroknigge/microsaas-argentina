"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Check, Circle, PartyPopper } from "lucide-react";

interface OnboardingChecklistProps {
  steps: Record<string, boolean>;
}

const STEPS = [
  { key: "complete_profile", href: "/configuracion" as const },
  { key: "choose_plan", href: "/precios" as const },
  { key: "tax_info", href: "/configuracion" as const },
];

export function OnboardingChecklist({ steps }: OnboardingChecklistProps) {
  const t = useTranslations("onboarding");
  const allDone = STEPS.every((s) => steps[s.key]);

  if (allDone) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 p-4">
        <PartyPopper className="h-5 w-5 text-green-600" />
        <span className="text-sm font-medium text-green-700">{t("allDone")}</span>
      </div>
    );
  }

  const completed = STEPS.filter((s) => steps[s.key]).length;

  return (
    <div className="rounded-lg border p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold">{t("title")}</h3>
        <span className="text-muted-foreground text-xs">
          {completed}/{STEPS.length}
        </span>
      </div>
      <div className="flex flex-col gap-2">
        {STEPS.map((step) => {
          const done = steps[step.key];
          return (
            <div key={step.key} className="flex items-center gap-3">
              {done ? (
                <Check className="h-4 w-4 text-green-600" />
              ) : (
                <Circle className="text-muted-foreground h-4 w-4" />
              )}
              <Link
                href={step.href}
                className={`text-sm ${done ? "text-muted-foreground line-through" : "text-foreground hover:underline"}`}
              >
                {t(step.key)}
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
