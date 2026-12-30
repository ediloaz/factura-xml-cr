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
    <span className="print-hidden mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
      <button
        type="button"
        onClick={copy}
        className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line-strong bg-paper px-3 text-sm font-medium text-ink hover:bg-sunken sm:min-h-9"
      >
        <Icon aria-hidden="true" className="size-4" />
        Copiar clave
      </button>
      <span role="status" className="text-sm text-ink-muted">
        {MESSAGES[status]}
      </span>
    </span>
  );
}
