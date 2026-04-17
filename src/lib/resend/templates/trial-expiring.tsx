import * as React from "react";

interface TrialExpiringProps {
  fullName?: string;
  daysLeft: number;
  upgradeUrl: string;
  locale?: "es" | "en";
}

const copy = {
  es: {
    subject: "Tu prueba está por expirar — MiSaaS",
    title: "Tu prueba termina pronto",
    greeting: "Hola",
    body: (days: number) => `Te quedan ${days} día${days === 1 ? "" : "s"} de prueba.`,
    upgrade: "Elegir plan",
    footer: "Elegí un plan antes de que expire para no perder acceso.",
  },
  en: {
    subject: "Your trial is ending soon — MiSaaS",
    title: "Your trial is ending",
    greeting: "Hi",
    body: (days: number) => `You have ${days} day${days === 1 ? "" : "s"} left on your trial.`,
    upgrade: "Choose a plan",
    footer: "Pick a plan before it expires to keep access.",
  },
};

export function TrialExpiringEmail({
  fullName = "",
  daysLeft,
  upgradeUrl,
  locale = "es",
}: TrialExpiringProps) {
  const t = copy[locale];
  return (
    <div style={{ fontFamily: "Arial, sans-serif", maxWidth: 600, margin: "0 auto", padding: 20 }}>
      <h1 style={{ fontSize: 24 }}>{t.title}</h1>
      <p>
        {t.greeting}
        {fullName ? ` ${fullName}` : ""}, {t.body(daysLeft)}
      </p>
      <p style={{ marginTop: 24 }}>
        <a
          href={upgradeUrl}
          style={{
            backgroundColor: "#111",
            color: "white",
            padding: "10px 20px",
            textDecoration: "none",
            borderRadius: 4,
          }}
        >
          {t.upgrade}
        </a>
      </p>
      <p style={{ fontSize: 14, color: "#999", marginTop: 32 }}>{t.footer}</p>
    </div>
  );
}

export function getTrialExpiringSubject(locale: "es" | "en" = "es") {
  return copy[locale].subject;
}
