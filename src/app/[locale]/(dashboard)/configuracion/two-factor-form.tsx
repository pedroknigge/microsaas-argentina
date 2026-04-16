"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { enrollMFA, verifyMFA, unenrollMFA } from "@/actions/auth";
import { Shield, Trash2 } from "lucide-react";

export function TwoFactorForm({
  factors,
}: {
  factors: Array<{ id: string; friendlyName?: string }>;
}) {
  const t = useTranslations("settings");
  const [enrollData, setEnrollData] = useState<{
    id: string;
    qrCode: string;
    secret: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleEnroll() {
    setLoading(true);
    setError(null);
    const result = await enrollMFA();
    setLoading(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    setEnrollData(result.data);
  }

  async function handleVerify(formData: FormData) {
    if (!enrollData) return;
    setLoading(true);
    setError(null);
    const fd = new FormData();
    fd.set("factorId", enrollData.id);
    fd.set("code", formData.get("code") as string);
    const result = await verifyMFA(fd);
    setLoading(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    setEnrollData(null);
    setSuccess(t("twoFactorEnabled"));
  }

  async function handleRemove(factorId: string) {
    setLoading(true);
    setError(null);
    const result = await unenrollMFA(factorId);
    setLoading(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    setSuccess(t("twoFactorDisabled"));
    // Force refresh
    window.location.reload();
  }

  return (
    <div className="flex flex-col gap-4">
      {error && (
        <div className="bg-destructive/10 text-destructive rounded-md p-3 text-sm">{error}</div>
      )}
      {success && (
        <div className="rounded-md bg-green-50 p-3 text-sm text-green-700">{success}</div>
      )}

      {factors.length > 0 && !enrollData && (
        <div className="space-y-2">
          {factors.map((factor) => (
            <div
              key={factor.id}
              className="flex items-center justify-between rounded-md border p-3"
            >
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-green-600" />
                <span className="text-sm">{factor.friendlyName || "Authenticator"}</span>
              </div>
              <button
                onClick={() => handleRemove(factor.id)}
                disabled={loading}
                className="text-destructive text-sm hover:underline"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {factors.length === 0 && !enrollData && (
        <>
          <p className="text-muted-foreground text-sm">{t("twoFactorDescription")}</p>
          <button
            onClick={handleEnroll}
            disabled={loading}
            className="hover:bg-accent h-10 w-fit rounded-md border px-4 text-sm font-medium disabled:opacity-50"
          >
            {loading ? "..." : t("enableTwoFactor")}
          </button>
        </>
      )}

      {enrollData && (
        <div className="flex flex-col gap-4">
          <p className="text-muted-foreground text-sm">{t("scanQrCode")}</p>
          <img src={enrollData.qrCode} alt="QR Code" className="mx-auto h-48 w-48" />
          <p className="text-muted-foreground text-center text-xs">
            Secret: <code className="bg-muted rounded px-1">{enrollData.secret}</code>
          </p>
          <form action={handleVerify} className="flex flex-col gap-3">
            <input
              name="code"
              type="text"
              required
              placeholder="123456"
              maxLength={6}
              className="h-10 rounded-md border bg-transparent px-3 text-center text-sm tracking-widest"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-primary text-primary-foreground hover:bg-primary/90 h-10 rounded-md text-sm font-medium disabled:opacity-50"
            >
              {loading ? "..." : t("verify")}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
