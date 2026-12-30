import { Printer } from "lucide-react";
import { BUTTON_STYLES, TOOLBAR_BUTTON } from "./button-styles";

export const PRINT_HELP_ID = "ayuda-pdf";

/** Prints the active document through the browser's own dialog, which is also where a PDF is saved. */
export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      aria-describedby={PRINT_HELP_ID}
      className={`${BUTTON_STYLES.primary} ${TOOLBAR_BUTTON}`}
    >
      <Printer aria-hidden="true" className="size-4.5" />
      Imprimir o guardar PDF
    </button>
  );
}

/** How to pick "Save as PDF" as the destination of the print dialog, on a computer and on a phone. */
export function PrintHelp() {
  return (
    <details className="text-sm text-ink-muted">
      <summary className="inline-flex min-h-6 cursor-pointer items-center rounded-sm text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent">
        Cómo guardarlo como PDF
      </summary>
      <div className="mt-2 max-w-2xl">
        <p id={PRINT_HELP_ID}>
          Se imprime solo el documento abierto, sin botones ni lista de
          archivos. Para un PDF, elegí «Guardar como PDF» como destino en el
          diálogo de impresión.
        </p>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          <li>
            <strong className="font-medium text-ink">En computadora:</strong>{" "}
            está en «Destino» o «Impresora».
          </li>
          <li>
            <strong className="font-medium text-ink">En Android:</strong> está
            en la lista de impresoras, arriba del todo.
          </li>
          <li>
            <strong className="font-medium text-ink">En iPhone o iPad:</strong>{" "}
            tocá Compartir en la vista previa y elegí «Guardar en Archivos».
          </li>
        </ul>
      </div>
    </details>
  );
}
