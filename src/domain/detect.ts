import { DOCUMENT_TYPES, SCHEMA_VERSION, type DocumentType } from "./catalog";
import { readError, type DetectedRoot, type ReadError } from "./result";

export type Detection =
  | { readonly ok: true; readonly type: DocumentType }
  | { readonly ok: false; readonly error: ReadError };

// Hacienda namespaces of any version: the current CDN form and the one used up to version 4.2.
const HACIENDA_NAMESPACE =
  /^https?:\/\/(?:cdn\.comprobanteselectronicos\.go\.cr\/xml-schemas|tribunet\.hacienda\.go\.cr\/docs\/esquemas\/\d{4})\/v(\d+(?:\.\d+)*)\/[A-Za-z]+$/;

function haciendaVersion(namespace: string | null): string | undefined {
  return namespace ? HACIENDA_NAMESPACE.exec(namespace)?.[1] : undefined;
}

/**
 * Identifies the document only by the exact local name and namespace of its root element. File
 * names, nested nodes, currencies and references never take part.
 */
export function detect(root: Element): Detection {
  const namespace = root.namespaceURI;
  const version = haciendaVersion(namespace);
  const detected: DetectedRoot = {
    localName: root.localName,
    namespace,
    ...(version ? { version } : {}),
  };

  const type = DOCUMENT_TYPES.find((entry) => entry.kind === root.localName);
  if (type && type.namespace === namespace) return { ok: true, type };
  if (version && version !== SCHEMA_VERSION) {
    return { ok: false, error: readError("unsupported-version", detected) };
  }
  if (type) {
    return { ok: false, error: readError("namespace-mismatch", detected) };
  }
  return { ok: false, error: readError("unknown-root", detected) };
}
