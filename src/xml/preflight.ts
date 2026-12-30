import { MAX_FILE_BYTES } from "./limits";

export type PreflightFailure =
  "too-large" | "empty" | "pdf" | "zip" | "encoding" | "html" | "dtd";

export type PreflightResult =
  { ok: true; text: string } | { ok: false; code: PreflightFailure };

const PDF_SIGNATURE = "%PDF-";
const ZIP_SIGNATURES = ["PK\u0003\u0004", "PK\u0005\u0006", "PK\u0007\u0008"];
const SIGNATURE_LENGTH = 5;

// Matches a document that opens as a web page, after an optional XML declaration and comments.
const HTML_START =
  /^\s*(?:<\?xml[^>]*\?>\s*)?(?:<!--[\s\S]*?-->\s*)*<(?:!doctype\s+html|html[\s>/])/i;
// Rejected before parsing so the parser never sees an internal subset or an entity to expand.
const DOCTYPE_OR_ENTITY = /<!\s*(?:DOCTYPE|ENTITY)/i;

const BYTE_ORDER_MARK = "\uFEFF";
// UTF-8 needs at most three bytes per UTF-16 code unit, so shorter strings can skip the exact count.
const MAX_BYTES_PER_CODE_UNIT = 3;

function fail(code: PreflightFailure): PreflightResult {
  return { ok: false, code };
}

function binarySignature(prefix: string): PreflightFailure | undefined {
  if (prefix.startsWith(PDF_SIGNATURE)) return "pdf";
  if (ZIP_SIGNATURES.some((signature) => prefix.startsWith(signature))) {
    return "zip";
  }
  return undefined;
}

function checkText(text: string): PreflightResult {
  const content = text.startsWith(BYTE_ORDER_MARK) ? text.slice(1) : text;
  if (content.trim() === "") return fail("empty");
  const signature = binarySignature(content.slice(0, SIGNATURE_LENGTH));
  if (signature) return fail(signature);
  if (HTML_START.test(content)) return fail("html");
  if (DOCTYPE_OR_ENTITY.test(content)) return fail("dtd");
  return { ok: true, text: content };
}

function utf8Length(text: string): number {
  if (text.length * MAX_BYTES_PER_CODE_UNIT <= MAX_FILE_BYTES) return 0;
  return new TextEncoder().encode(text).length;
}

/** Validates raw file bytes and decodes them as strict UTF-8 (with or without BOM). */
export function preflightBytes(bytes: Uint8Array): PreflightResult {
  if (bytes.length > MAX_FILE_BYTES) return fail("too-large");
  if (bytes.length === 0) return fail("empty");
  const prefix = String.fromCharCode(...bytes.subarray(0, SIGNATURE_LENGTH));
  const signature = binarySignature(prefix);
  if (signature) return fail(signature);
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return fail("encoding");
  }
  return checkText(text);
}

/** Validates text that is already decoded (bundled examples, pasted content). */
export function preflightText(text: string): PreflightResult {
  if (utf8Length(text) > MAX_FILE_BYTES) return fail("too-large");
  return checkText(text);
}
