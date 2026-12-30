import { SCHEMA_VERSION, type ParsedDocument } from "@/domain";
import type { ReactNode } from "react";
import { CopyButton } from "./copy-button";
import {
  CONSECUTIVE_GROUPS,
  DateTime,
  Digits,
  KEY_GROUPS,
  NOT_IN_XML,
} from "./parts";

interface Identifiers {
  /** Only for the messages: a voucher's type is already its title and code. */
  readonly kind?: string;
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
        keyLabel: "Clave",
        consecutiveLabel: "Consecutivo",
        consecutive: document.consecutive,
        dateLabel: "Fecha de emisión",
        date: document.issuedAt,
      };
  }
}

const BADGE =
  "inline-flex items-center rounded-sm border px-1.5 py-px text-sm leading-5 font-medium";

function Meta({
  label,
  children,
  wide = false,
}: {
  label: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div
      className={
        wide
          ? "col-span-full"
          : "col-span-full grid grid-cols-subgrid items-baseline"
      }
    >
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className={wide ? "mt-1" : "min-w-0"}>{children}</dd>
    </div>
  );
}

/**
 * The mandatory header and the first thing of every view: the official name in large text, its
 * two-digit code when it has one, "XML 4.4" and its own description; beside it on a wide sheet (below
 * on a narrow one), the consecutive, the date with its own offset and the key with its copy button.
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
    <header className="doc-header grid gap-x-10 gap-y-6 border-b border-line pb-6 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,25rem)]">
      <div className="min-w-0">
        <h2
          id={headingId}
          tabIndex={-1}
          className="text-[1.75rem] leading-[1.15] font-semibold tracking-tight text-balance outline-none @lg:text-[2.125rem]"
        >
          {type.name}
        </h2>
        <p className="mt-3 flex flex-wrap gap-1.5">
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
        <p className="mt-3 max-w-xl text-ink-muted @lg:text-[1.0625rem]">
          {type.description}
        </p>
      </div>
      <dl className="doc-meta grid grid-cols-[max-content_minmax(0,1fr)] gap-x-5 gap-y-2.5 self-start text-[0.9375rem] @3xl:border-l @3xl:border-line @3xl:pl-6">
        {ids.kind && <Meta label="Tipo">{ids.kind}</Meta>}
        {ids.consecutiveLabel && (
          <Meta label={ids.consecutiveLabel}>
            {ids.consecutive ? (
              <Digits groups={CONSECUTIVE_GROUPS}>{ids.consecutive}</Digits>
            ) : (
              NOT_IN_XML
            )}
          </Meta>
        )}
        {ids.dateLabel && (
          <Meta label={ids.dateLabel}>
            {ids.date ? <DateTime value={ids.date} /> : NOT_IN_XML}
          </Meta>
        )}
        <Meta label={ids.keyLabel} wide>
          {key ? (
            <>
              <Digits groups={KEY_GROUPS}>{key}</Digits>
              <CopyButton value={key} />
            </>
          ) : (
            NOT_IN_XML
          )}
        </Meta>
      </dl>
    </header>
  );
}
