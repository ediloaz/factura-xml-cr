import { FileUp, FlaskConical } from "lucide-react";
import type { Ref } from "react";
import { BUTTON_STYLES } from "./button-styles";

/**
 * The first screen of the viewer: open files or try an example. With a mouse, a side of the panel
 * invites to drop the files, and it answers while they are dragged over the viewer.
 */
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
      className={`grid rounded-md border bg-paper shadow-sheet md:pointer-fine:grid-cols-[minmax(0,1fr)_minmax(0,19rem)] ${
        dragging ? "border-accent" : "border-line"
      }`}
    >
      <div className="px-5 py-6 sm:px-8 sm:py-8">
        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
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
        <p className="mt-5 max-w-xl text-sm text-ink-muted">
          Facturas, notas de crédito y débito, tiquetes, facturas de compra y de
          exportación, recibos de pago y mensajes de Hacienda, versión 4.4.
          Hasta 5 MiB por archivo.
        </p>
      </div>
      <div
        className={`hidden flex-col justify-center rounded-r-md border-l px-6 py-6 md:pointer-fine:flex ${
          dragging
            ? "border-accent bg-accent-soft text-on-accent-soft"
            : "border-line bg-sunken/60"
        }`}
      >
        <p className="font-semibold">
          {dragging ? "Soltá los archivos para abrirlos" : "Soltá tus XML aquí"}
        </p>
        <p
          className={`mt-1 text-sm ${dragging ? "text-on-accent-soft" : "text-ink-muted"}`}
        >
          También podés arrastrar y soltar uno o varios archivos XML en este
          recuadro.
        </p>
      </div>
    </div>
  );
}
