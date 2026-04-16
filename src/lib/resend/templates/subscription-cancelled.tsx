import * as React from "react";

interface SubscriptionCancelledProps {
  fullName?: string;
  planName: string;
  locale?: "es" | "en";
}

const copy = {
  es: {
    subject: "Tu suscripción fue cancelada — MiSaaS",
    title: "Suscripción cancelada",
    greeting: "Hola",
    body: "Tu suscripción fue cancelada.",
    plan: "Plan cancelado",
    resubscribe: "Si cambiás de opinión, podés volver a suscribirte en cualquier momento.",
    cta: "Ver planes",
    footer: "El equipo de MiSaaS",
  },
  en: {
    subject: "Your subscription was cancelled — MiSaaS",
    title: "Subscription cancelled",
    greeting: "Hi",
    body: "Your subscription has been cancelled.",
    plan: "Cancelled plan",
    resubscribe: "If you change your mind, you can resubscribe anytime.",
    cta: "See plans",
    footer: "The MiSaaS team",
  },
};

export function SubscriptionCancelledEmail({
  fullName = "",
  planName,
  locale = "es",
}: SubscriptionCancelledProps) {
  const t = copy[locale];
  return (
    <div
      style={{
        fontFamily: "Arial, sans-serif",
        maxWidth: "600px",
        margin: "0 auto",
        padding: "20px",
      }}
    >
      <h1 style={{ fontSize: "24px", color: "#111" }}>{t.title}</h1>
      <p style={{ fontSize: "16px", color: "#555", lineHeight: "1.5" }}>
        {t.greeting}
        {fullName ? ` ${fullName}` : ""}, {t.body}
      </p>
      <div
        style={{
          padding: "12px 16px",
          backgroundColor: "#f9f9f9",
          borderRadius: "6px",
          marginTop: "16px",
        }}
      >
        <span style={{ color: "#999", fontSize: "14px" }}>{t.plan}: </span>
        <span style={{ fontWeight: "bold", fontSize: "14px" }}>{planName}</span>
      </div>
      <p style={{ fontSize: "14px", color: "#555", marginTop: "16px" }}>{t.resubscribe}</p>
      <a
        href={`${process.env.NEXT_PUBLIC_APP_URL}/precios`}
        style={{
          display: "inline-block",
          padding: "12px 24px",
          backgroundColor: "#111",
          color: "#fff",
          textDecoration: "none",
          borderRadius: "6px",
          fontSize: "14px",
          marginTop: "16px",
        }}
      >
        {t.cta}
      </a>
      <p style={{ fontSize: "14px", color: "#999", marginTop: "32px" }}>{t.footer}</p>
    </div>
  );
}

export function getSubscriptionCancelledSubject(locale: "es" | "en" = "es") {
  return copy[locale].subject;
}
