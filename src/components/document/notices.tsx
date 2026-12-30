import { TriangleAlert } from "lucide-react";
import type { Warning } from "@/domain";

/** Consistency and partial-reading warnings, worded by the reader for screen and print. */
export function Warnings({ warnings }: { warnings: readonly Warning[] }) {
  if (warnings.length === 0) return null;
  return (
    <section
      aria-label="Advertencias de la lectura"
      className="doc-warnings mt-6 rounded-md border border-warn-edge bg-warn-soft p-4 text-warn-ink"
    >
      <h3 className="flex items-center gap-2 font-semibold">
        <TriangleAlert aria-hidden="true" className="size-5 shrink-0" />
        Revisá antes de usar este documento
      </h3>
      <ul className="mt-2 list-disc space-y-1 pl-6">
        {warnings.map((warning, index) => (
          <li key={`${warning.code}-${index}`}>{warning.message}</li>
        ))}
      </ul>
    </section>
  );
}

/** The fixed notices, on screen and in print. */
export function Notices({ sample }: { sample: boolean }) {
  return (
    <footer className="doc-notices mt-8 space-y-1 border-t border-line pt-4 text-sm text-ink-muted">
      <p>
        Vista informativa generada a partir del XML. No verifica la firma
        digital ni la aceptación de Hacienda y no sustituye el archivo original.
      </p>
      <p>Esta herramienta es independiente del Ministerio de Hacienda.</p>
      {sample && <p>Ejemplo ficticio: todos los datos son inventados.</p>}
    </footer>
  );
}
