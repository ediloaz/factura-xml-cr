import { SCHEMA_VERSION, type ParsedDocument } from "@/domain";
import { formatDateTime } from "@/format";
import { CopyButton } from "./copy-button";
import { Digits, NOT_IN_XML } from "./parts";

interface Identifiers {
  readonly kind: string;
  readonly keyLabel: string;
  readonly consecutiveLabel?: string;
  readonly consecutive?: string;
  readonly dateLabel?: string;
  readonly date?: string;
}

function identifiersOf(document: ParsedDocument): Identifiers {
  switch (document.kind) {
    case "MensajeReceptor":
      return {
        kind: "Mensaje sobre un comprobante, no un comprobante",
        keyLabel: "Clave del comprobante confirmado",
        consecutiveLabel: "Consecutivo de la confirmación",
        consecutive: document.consecutive,
        dateLabel: "Fecha de la confirmación",
        date: document.issuedAt,
      };
    case "MensajeHacienda":
      return {
        kind: "Mensaje sobre un comprobante, no un comprobante",
        keyLabel: "Clave del comprobante",
      };
    default:
      return {
        kind: `Comprobante electrónico ${document.type.code}`,
        keyLabel: "Clave",
        consecutiveLabel: "Consecutivo",
        consecutive: document.consecutive,
        dateLabel: "Fecha de emisión",
        date: document.issuedAt,
      };
  }
}

const BADGE =
  "inline-flex items-center rounded-sm border px-2 py-0.5 text-sm font-medium";

/**
 * The mandatory header and the first thing of every view: the official name in large text, its
 * two-digit code when it has one, "XML 4.4", its own description, then type, key and consecutive.
 * It never falls back to a generic "Factura electrónica" title.
 */
export function DocumentHeader({
  document,
  sample,
  headingId,
}: {
  document: ParsedDocument;
  sample: boolean;
  headingId: string;
}) {
  const { type, key } = document;
  const code = type.family === "voucher" ? type.code : undefined;
  const ids = identifiersOf(document);
  return (
    <header className="doc-header">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h2
          id={headingId}
          tabIndex={-1}
          className="text-[1.75rem] leading-tight font-semibold tracking-tight text-balance outline-none sm:text-4xl"
        >
          {type.name}
        </h2>
        <p className="flex flex-wrap gap-2">
          {code && (
            <span className={`${BADGE} border-ink font-mono`}>
              <span className="sr-only">Código </span>
              {code}
            </span>
          )}
          <span className={`${BADGE} border-accent text-accent`}>
            XML {SCHEMA_VERSION}
          </span>
          {sample && (
            <span
              className={`${BADGE} border-dashed border-warn-edge bg-warn-soft text-warn-ink`}
            >
              Ejemplo ficticio
            </span>
          )}
        </p>
      </div>
      <p className="mt-2 max-w-3xl text-lg text-ink-muted">
        {type.description}
      </p>
      <dl className="mt-5 grid gap-x-8 gap-y-3 border-t border-line pt-4 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-ink-muted">Tipo</dt>
          <dd className="mt-0.5">{ids.kind}</dd>
        </div>
        {ids.dateLabel && (
          <div>
            <dt className="text-sm text-ink-muted">{ids.dateLabel}</dt>
            <dd className="mt-0.5 tabular-nums">
              {ids.date ? formatDateTime(ids.date) : NOT_IN_XML}
            </dd>
          </div>
        )}
        <div className="sm:col-span-2">
          <dt className="text-sm text-ink-muted">{ids.keyLabel}</dt>
          <dd className="mt-0.5">
            {key ? (
              <>
                <Digits>{key}</Digits>
                <CopyButton value={key} />
              </>
            ) : (
              NOT_IN_XML
            )}
          </dd>
        </div>
        {ids.consecutiveLabel && (
          <div className="sm:col-span-2">
            <dt className="text-sm text-ink-muted">{ids.consecutiveLabel}</dt>
            <dd className="mt-0.5">
              {ids.consecutive ? (
                <Digits>{ids.consecutive}</Digits>
              ) : (
                NOT_IN_XML
              )}
            </dd>
          </div>
        )}
      </dl>
    </header>
  );
}
