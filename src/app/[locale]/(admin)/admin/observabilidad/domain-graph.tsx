"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Copy, Check } from "lucide-react";

export function DomainGraph({ mermaid }: { mermaid: string }) {
  const t = useTranslations("admin.observability");
  const [copied, setCopied] = useState(false);
  const [showRaw, setShowRaw] = useState(false);

  // Encode mermaid for the live editor URL
  const editorUrl = `https://mermaid.live/edit#pako:${btoa(JSON.stringify({ code: mermaid }))}`;

  async function handleCopy() {
    await navigator.clipboard.writeText(mermaid);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setShowRaw(!showRaw)}
          className="text-primary text-xs font-medium hover:underline"
        >
          {showRaw ? t("hideCode") : t("showCode")}
        </button>
        <button
          onClick={handleCopy}
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs"
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          {copied ? t("copied") : t("copyMermaid")}
        </button>
        <a
          href={editorUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary text-xs hover:underline"
        >
          {t("openInEditor")}
        </a>
      </div>

      {showRaw && (
        <pre className="bg-muted/50 overflow-x-auto rounded-md border p-4 text-xs">{mermaid}</pre>
      )}

      {/* Render mermaid using mermaid.ink (free API, no dependency needed) */}
      <div className="overflow-x-auto rounded-md border bg-white p-4">
        <img
          src={`https://mermaid.ink/img/${btoa(mermaid)}`}
          alt="Domain Architecture"
          className="mx-auto max-w-full"
          onError={(e) => {
            // Fallback: show raw code if image fails
            (e.target as HTMLImageElement).style.display = "none";
            (e.target as HTMLImageElement).parentElement!.innerHTML =
              `<pre class="text-xs text-muted-foreground">${mermaid}</pre>`;
          }}
        />
      </div>
    </div>
  );
}
