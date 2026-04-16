import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "MiSaaS";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const title =
    locale === "en" ? "Your SaaS, ready for Argentina" : "Tu SaaS, listo para Argentina";
  const subtitle =
    locale === "en"
      ? "Launch your micro-SaaS with local payments"
      : "Lanza tu micro-SaaS con pagos locales";

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        backgroundColor: "#09090b",
        color: "#fafafa",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ fontSize: 60, fontWeight: 700, marginBottom: 16 }}>MiSaaS</div>
      <div style={{ fontSize: 36, fontWeight: 600, marginBottom: 8 }}>{title}</div>
      <div style={{ fontSize: 24, color: "#a1a1aa" }}>{subtitle}</div>
    </div>,
    { ...size }
  );
}
