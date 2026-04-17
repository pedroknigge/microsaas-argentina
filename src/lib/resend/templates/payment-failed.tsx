import * as React from "react";

interface PaymentFailedProps {
  fullName?: string;
  planName: string;
  reason?: string;
  retryUrl: string;
  locale?: "es" | "en";
}

const copy = {
  es: {
    subject: "Problema con tu pago — MiSaaS",
    title: "No pudimos procesar tu pago",
    greeting: "Hola",
    body: "Intentamos cobrar tu suscripción pero el pago fue rechazado.",
    plan: "Plan",
    reason: "Motivo",
    retry: "Actualizar medio de pago",
    footer: "Si necesitás ayuda, respondé este email.",
  },
  en: {
    subject: "Payment issue — MiSaaS",
    title: "We couldn't process your payment",
    greeting: "Hi",
    body: "We tried to charge your subscription but the payment was declined.",
    plan: "Plan",
    reason: "Reason",
    retry: "Update payment method",
    footer: "Reply to this email if you need help.",
  },
};

export function PaymentFailedEmail({
  fullName = "",
  planName,
  reason,
  retryUrl,
  locale = "es",
}: PaymentFailedProps) {
  const t = copy[locale];
  return (
    <div style={{ fontFamily: "Arial, sans-serif", maxWidth: 600, margin: "0 auto", padding: 20 }}>
      <h1 style={{ fontSize: 24, color: "#b00020" }}>{t.title}</h1>
      <p>
        {t.greeting}
        {fullName ? ` ${fullName}` : ""}, {t.body}
      </p>
      <p>
        <strong>{t.plan}:</strong> {planName}
      </p>
      {reason && (
        <p>
          <strong>{t.reason}:</strong> {reason}
        </p>
      )}
      <p style={{ marginTop: 24 }}>
        <a
          href={retryUrl}
          style={{
            backgroundColor: "#111",
            color: "white",
            padding: "10px 20px",
            textDecoration: "none",
            borderRadius: 4,
          }}
        >
          {t.retry}
        </a>
      </p>
      <p style={{ fontSize: 14, color: "#999", marginTop: 32 }}>{t.footer}</p>
    </div>
  );
}

export function getPaymentFailedSubject(locale: "es" | "en" = "es") {
  return copy[locale].subject;
}
