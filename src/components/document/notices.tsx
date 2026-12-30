import { TriangleAlert } from "lucide-react";
import type { Warning } from "@/domain";

/** Consistency and partial-reading warnings, worded by the reader for screen and print. */
export function Warnings({ warnings }: { warnings: readonly Warning[] }) {
  if (warnings.length === 0) return null;
  return (
    <section
      aria-label="Advertencias de la lectura"
      className="doc-warnings mt-6 flex gap-3 rounded-sm border border-warn-edge bg-warn-soft px-4 py-3 text-warn-ink"
    >
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      <div className="min-w-0">
        <h3 className="font-semibold">Revisá antes de usar este documento</h3>
        <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[0.9375rem]">
          {warnings.map((warning, index) => (
            <li key={`${warning.code}-${index}`}>{warning.message}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The fixed notices, on screen and in print. */
export function Notices({ sample }: { sample: boolean }) {
  return (
    <footer className="doc-notices mt-10 space-y-1 border-t border-line pt-4 text-[0.8125rem] leading-relaxed text-ink-muted">
      <p>
        Vista informativa generada a partir del XML. No verifica la firma
        digital ni la aceptación de Hacienda y no sustituye el archivo original.
      </p>
      <p>Esta herramienta es independiente del Ministerio de Hacienda.</p>
      {sample && <p>Ejemplo ficticio: todos los datos son inventados.</p>}
    </footer>
  );
}
