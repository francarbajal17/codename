"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";

import { Button } from "@/components/ui/button";

export function CopyLinkButton({
  label,
  getLink,
  variant = "default",
}: {
  label: string;
  getLink: () => Promise<string | null>;
  variant?: "default" | "outline" | "accent";
}) {
  const [copied, setCopied] = useState(false);
  const [manualLink, setManualLink] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  async function copy() {
    setFailed(false);
    setManualLink(null);
    const link = await getLink().catch(() => null);
    if (!link) {
      setFailed(true);
      return;
    }
    if (await writeToClipboard(link)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2_500);
    } else {
      setManualLink(link);
    }
  }

  return (
    <div>
      <Button
        type="button"
        size="xl"
        variant={variant}
        className="w-full"
        onClick={copy}
      >
        {copied ? <Check /> : <Link2 />}
        <span aria-live="polite">{copied ? "Link copiado" : label}</span>
      </Button>
      {manualLink ? (
        <label className="mt-2 block text-sm">
          Copialo a mano:
          <input
            readOnly
            value={manualLink}
            onFocus={(event) => event.target.select()}
            className="mt-1 w-full rounded-lg border border-white/20 bg-slate-950/50 px-3 py-2"
          />
        </label>
      ) : null}
      {failed ? (
        <p role="alert" className="mt-2 text-sm font-semibold text-red-300">
          No pudimos obtener el link. Probá de nuevo.
        </p>
      ) : null}
    </div>
  );
}

async function writeToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // The clipboard API is missing when playing over plain HTTP on Wi-Fi.
    const field = document.createElement("textarea");
    field.value = text;
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.append(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    return copied;
  }
}
