import * as React from "react";

interface PaymentReceiptProps {
  fullName?: string;
  amount: string;
  planName: string;
  date: string;
  locale?: "es" | "en";
}

const copy = {
  es: {
    subject: "Recibo de pago — MiSaaS",
    title: "Recibo de pago",
    greeting: "Hola",
    body: "Tu pago fue procesado exitosamente.",
    plan: "Plan",
    amount: "Monto",
    date: "Fecha",
    footer: "El equipo de MiSaaS",
  },
  en: {
    subject: "Payment receipt — MiSaaS",
    title: "Payment receipt",
    greeting: "Hi",
    body: "Your payment was processed successfully.",
    plan: "Plan",
    amount: "Amount",
    date: "Date",
    footer: "The MiSaaS team",
  },
};

export function PaymentReceiptEmail({
  fullName = "",
  amount,
  planName,
  date,
  locale = "es",
}: PaymentReceiptProps) {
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
      <p style={{ fontSize: "16px", color: "#555" }}>
        {t.greeting}
        {fullName ? ` ${fullName}` : ""}, {t.body}
      </p>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          marginTop: "16px",
        }}
      >
        <tbody>
          <tr>
            <td
              style={{
                padding: "8px 0",
                borderBottom: "1px solid #eee",
                color: "#999",
              }}
            >
              {t.plan}
            </td>
            <td
              style={{
                padding: "8px 0",
                borderBottom: "1px solid #eee",
                textAlign: "right",
              }}
            >
              {planName}
            </td>
          </tr>
          <tr>
            <td
              style={{
                padding: "8px 0",
                borderBottom: "1px solid #eee",
                color: "#999",
              }}
            >
              {t.amount}
            </td>
            <td
              style={{
                padding: "8px 0",
                borderBottom: "1px solid #eee",
                textAlign: "right",
                fontWeight: "bold",
              }}
            >
              {amount}
            </td>
          </tr>
          <tr>
            <td style={{ padding: "8px 0", color: "#999" }}>{t.date}</td>
            <td style={{ padding: "8px 0", textAlign: "right" }}>{date}</td>
          </tr>
        </tbody>
      </table>
      <p style={{ fontSize: "14px", color: "#999", marginTop: "32px" }}>{t.footer}</p>
    </div>
  );
}

export function getPaymentReceiptSubject(locale: "es" | "en" = "es") {
  return copy[locale].subject;
}
