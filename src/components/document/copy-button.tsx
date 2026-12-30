import { Check, Copy } from "lucide-react";
import { useState } from "react";

type CopyStatus = "idle" | "copied" | "failed";

const MESSAGES: Readonly<Record<CopyStatus, string>> = {
  idle: "",
  copied: "Clave copiada.",
  failed: "No se pudo copiar: seleccioná la clave y copiala a mano.",
};

/** Copies only when asked: nothing reaches the clipboard on its own. */
export function CopyButton({ value }: { value: string }) {
  const [status, setStatus] = useState<CopyStatus>("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  const Icon = status === "copied" ? Check : Copy;
  return (
    <span className="print-hidden mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
      <button
        type="button"
        onClick={copy}
        aria-label="Copiar clave"
        className="-ml-1.5 inline-flex min-h-8 items-center gap-1.5 rounded-sm px-1.5 text-sm font-medium text-accent hover:bg-accent-soft"
      >
        <Icon aria-hidden="true" className="size-3.5" />
        Copiar
      </button>
      <span role="status" className="text-sm text-ink-muted">
        {MESSAGES[status]}
      </span>
    </span>
  );
}
