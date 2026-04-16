import * as React from "react";

interface SubscriptionChangedProps {
  fullName?: string;
  oldPlan: string;
  newPlan: string;
  locale?: "es" | "en";
}

const copy = {
  es: {
    subject: "Tu plan fue actualizado — MiSaaS",
    title: "Plan actualizado",
    greeting: "Hola",
    body: "Tu suscripción fue actualizada exitosamente.",
    from: "Plan anterior",
    to: "Nuevo plan",
    cta: "Ver mi suscripción",
    footer: "El equipo de MiSaaS",
  },
  en: {
    subject: "Your plan was updated — MiSaaS",
    title: "Plan updated",
    greeting: "Hi",
    body: "Your subscription was updated successfully.",
    from: "Previous plan",
    to: "New plan",
    cta: "View my subscription",
    footer: "The MiSaaS team",
  },
};

export function SubscriptionChangedEmail({
  fullName = "",
  oldPlan,
  newPlan,
  locale = "es",
}: SubscriptionChangedProps) {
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
      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "16px" }}>
        <tbody>
          <tr>
            <td style={{ padding: "8px 0", borderBottom: "1px solid #eee", color: "#999" }}>
              {t.from}
            </td>
            <td style={{ padding: "8px 0", borderBottom: "1px solid #eee", textAlign: "right" }}>
              {oldPlan}
            </td>
          </tr>
          <tr>
            <td style={{ padding: "8px 0", color: "#999" }}>{t.to}</td>
            <td style={{ padding: "8px 0", textAlign: "right", fontWeight: "bold" }}>{newPlan}</td>
          </tr>
        </tbody>
      </table>
      <a
        href={`${process.env.NEXT_PUBLIC_APP_URL}/facturacion`}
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

export function getSubscriptionChangedSubject(locale: "es" | "en" = "es") {
  return copy[locale].subject;
}
