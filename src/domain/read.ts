import { MAX_FILE_BYTES } from "@/xml/limits";
import { parseXml } from "@/xml/parse";
import {
  preflightBytes,
  preflightText,
  type PreflightResult,
} from "@/xml/preflight";
import { createReader } from "@/xml/reader";

import { detect } from "./detect";
import { extractMessage } from "./extract/messages";
import { extractVoucher } from "./extract/voucher";
import { readError, type ReadResult } from "./result";

function interpret(preflight: PreflightResult): ReadResult {
  if (!preflight.ok) return { ok: false, error: readError(preflight.code) };
  const parsed = parseXml(preflight.text);
  if (!parsed.ok) return { ok: false, error: readError(parsed.code) };
  const detection = detect(parsed.root);
  if (!detection.ok) return { ok: false, error: detection.error };
  const reader = createReader(parsed.root);
  const { document, warnings } =
    detection.type.family === "voucher"
      ? extractVoucher(reader, detection.type)
      : extractMessage(reader, detection.type);
  // Only the model leaves this function: the XML tree is released with it.
  return { ok: true, document, warnings };
}

/** Reads XML that is already text, such as the bundled examples. */
export function readXmlText(text: string): ReadResult {
  return interpret(preflightText(text));
}

/**
 * Reads one file entirely in memory. The size is checked before reading, and the content is
 * checked before anything is presented. Nothing about the file is stored or sent anywhere.
 */
export async function readXmlFile(input: File | string): Promise<ReadResult> {
  if (typeof input === "string") return readXmlText(input);
  if (input.size > MAX_FILE_BYTES) {
    return { ok: false, error: readError("too-large") };
  }
  let bytes: Uint8Array;
  try {
    bytes = new Uint8Array(await input.arrayBuffer());
  } catch {
    return { ok: false, error: readError("read-failed") };
  }
  return interpret(preflightBytes(bytes));
}
