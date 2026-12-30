import { FileUp, FlaskConical } from "lucide-react";
import type { Ref } from "react";
import { BUTTON_STYLES } from "./button-styles";

/** The first screen of the viewer: open files or try an example. */
export function OpenPanel({
  onOpen,
  onTryExample,
  openButtonRef,
  dragging,
}: {
  onOpen: () => void;
  onTryExample: () => void;
  openButtonRef: Ref<HTMLButtonElement>;
  dragging: boolean;
}) {
  return (
    <div
      className={`rounded-lg border-2 border-dashed px-4 py-8 text-center transition-colors sm:px-8 sm:py-12 ${
        dragging
          ? "border-accent bg-accent-soft"
          : "border-line-strong/60 bg-paper"
      }`}
    >
      <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
        <button
          ref={openButtonRef}
          type="button"
          onClick={onOpen}
          className={`${BUTTON_STYLES.primary} text-lg sm:px-6`}
        >
          <FileUp aria-hidden="true" className="size-5" />
          Abrir XML
        </button>
        <button
          type="button"
          onClick={onTryExample}
          className={`${BUTTON_STYLES.secondary} text-lg sm:px-6`}
        >
          <FlaskConical aria-hidden="true" className="size-5" />
          Probar un ejemplo
        </button>
      </div>
      <p className="mt-4 hidden text-ink-muted pointer-fine:block">
        También podés arrastrar y soltar uno o varios archivos XML aquí.
      </p>
      <p className="mt-4 text-sm text-ink-muted">
        Facturas, notas de crédito y débito, tiquetes, facturas de compra y de
        exportación, recibos de pago y mensajes de Hacienda, versión 4.4. Hasta
        5 MiB por archivo.
      </p>
    </div>
  );
}
