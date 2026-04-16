import * as React from "react";

interface WelcomeEmailProps {
  fullName?: string;
  locale?: "es" | "en";
}

const copy = {
  es: {
    subject: "Bienvenido a MiSaaS",
    greeting: "¡Hola",
    body: "Gracias por registrarte en MiSaaS. Estamos contentos de tenerte.",
    cta: "Ir al panel",
    footer: "El equipo de MiSaaS",
  },
  en: {
    subject: "Welcome to MiSaaS",
    greeting: "Hi",
    body: "Thanks for signing up for MiSaaS. We're glad to have you.",
    cta: "Go to dashboard",
    footer: "The MiSaaS team",
  },
};

export function WelcomeEmail({ fullName = "", locale = "es" }: WelcomeEmailProps) {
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
      <h1 style={{ fontSize: "24px", color: "#111" }}>
        {t.greeting}
        {fullName ? ` ${fullName}` : ""}!
      </h1>
      <p style={{ fontSize: "16px", color: "#555", lineHeight: "1.5" }}>{t.body}</p>
      <a
        href={`${process.env.NEXT_PUBLIC_APP_URL}/inicio`}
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
      <p
        style={{
          fontSize: "14px",
          color: "#999",
          marginTop: "32px",
        }}
      >
        {t.footer}
      </p>
    </div>
  );
}

export function getWelcomeSubject(locale: "es" | "en" = "es") {
  return copy[locale].subject;
}
