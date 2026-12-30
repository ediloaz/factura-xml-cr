import type { ParseFailure } from "@/xml/parse";
import type { PreflightFailure } from "@/xml/preflight";

import type { ParsedDocument } from "./model";

export type ReadErrorCode =
  | PreflightFailure
  | ParseFailure
  | "read-failed"
  | "unsupported-version"
  | "unknown-root"
  | "namespace-mismatch";

export interface DetectedRoot {
  readonly localName: string;
  readonly namespace: string | null;
  /** Schema version read from a Hacienda namespace, when there is one. */
  readonly version?: string;
}

export interface ReadError {
  readonly code: ReadErrorCode;
  /** What was detected, in one sentence. */
  readonly title: string;
  /** How to continue. */
  readonly hint: string;
  readonly detected?: DetectedRoot;
}

export type IdentifierField = "key" | "consecutive";

export type Warning =
  | {
      readonly code: "consecutive-type-mismatch";
      readonly message: string;
      readonly expected: string;
      readonly found: string;
    }
  | { readonly code: "key-consecutive-mismatch"; readonly message: string }
  | {
      readonly code: "identifiers-missing";
      readonly message: string;
      readonly fields: readonly IdentifierField[];
    }
  | {
      readonly code: "identifiers-malformed";
      readonly message: string;
      readonly fields: readonly IdentifierField[];
    }
  | {
      readonly code: "partial";
      readonly message: string;
      readonly missing: readonly string[];
    }
  | { readonly code: "currency-missing"; readonly message: string };

export type WarningCode = Warning["code"];

export type ReadResult =
  | {
      readonly ok: true;
      readonly document: ParsedDocument;
      readonly warnings: readonly Warning[];
    }
  | { readonly ok: false; readonly error: ReadError };

const VIEWER_SCOPE =
  "El visor lee los siete comprobantes electrónicos y los dos mensajes de Hacienda en la versión 4.4.";

const ERROR_TEXTS: Readonly<
  Record<ReadErrorCode, { readonly title: string; readonly hint: string }>
> = {
  "too-large": {
    title: "El archivo pesa más de 5 MiB.",
    hint: "Un comprobante XML pesa mucho menos: revisá que sea el XML y no un archivo con adjuntos.",
  },
  empty: {
    title: "El archivo está vacío.",
    hint: "Descargá de nuevo el XML original del correo o del sistema de facturación.",
  },
  pdf: {
    title: "Es un PDF, no un XML.",
    hint: "Buscá el archivo .xml que viene junto al PDF del comprobante.",
  },
  zip: {
    title: "Es un archivo comprimido (ZIP), no un XML.",
    hint: "Descomprimilo y abrí el archivo .xml que trae adentro.",
  },
  encoding: {
    title: "El archivo no está codificado en UTF-8.",
    hint: "Los comprobantes 4.4 vienen en UTF-8: abrí el XML original, sin convertirlo ni editarlo.",
  },
  html: {
    title: "Es una página web (HTML), no el XML de un comprobante.",
    hint: "Descargá el archivo .xml desde el correo o el sistema de facturación.",
  },
  dtd: {
    title:
      "El XML trae declaraciones DOCTYPE o ENTITY, que no se aceptan por seguridad.",
    hint: "Los comprobantes de Hacienda no las usan: abrí el XML original.",
  },
  malformed: {
    title: "El XML está mal formado y no se puede leer.",
    hint: "Puede estar incompleto o dañado: descargalo de nuevo.",
  },
  limits: {
    title:
      "El XML es demasiado grande o tiene demasiados niveles para leerlo con seguridad.",
    hint: VIEWER_SCOPE,
  },
  "read-failed": {
    title: "No se pudo leer el archivo.",
    hint: "Probá abrirlo de nuevo.",
  },
  "unsupported-version": {
    title:
      "Es un documento de Hacienda, pero no de la versión 4.4 que lee este visor.",
    hint: "Pedí o descargá el XML en la versión 4.4.",
  },
  "unknown-root": {
    title:
      "No es uno de los comprobantes ni de los mensajes XML 4.4 de Costa Rica.",
    hint: VIEWER_SCOPE,
  },
  "namespace-mismatch": {
    title:
      "El nombre del documento es conocido, pero su namespace no es el del esquema 4.4 que le corresponde.",
    hint: "Puede ser un XML de otro país o de otro esquema. Abrí el XML original del comprobante.",
  },
};

export function readError(
  code: ReadErrorCode,
  detected?: DetectedRoot,
): ReadError {
  const { title, hint } = ERROR_TEXTS[code];
  if (code === "unsupported-version" && detected?.version) {
    return {
      code,
      title: `Es un documento de Hacienda de la versión ${detected.version}; este visor lee la versión 4.4.`,
      hint,
      detected,
    };
  }
  return detected ? { code, title, hint, detected } : { code, title, hint };
}
