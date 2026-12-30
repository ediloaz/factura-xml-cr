import type { VoucherType } from "./catalog";
import {
  describeCode,
  CONSECUTIVE_DOCUMENT_TYPES,
  RECEIVER_MESSAGE_CONSECUTIVE_TYPES,
  RECEIVER_MESSAGE_RESULTS,
} from "./codes";
import type { IdentifierField, Warning } from "./result";

const KEY_PATTERN = /^\d{50}$/;
const CONSECUTIVE_PATTERN = /^\d{20}$/;
// Note 3: positions 9–10 of the consecutive are the type; positions 22–41 of the key are the consecutive.
const TYPE_START = 8;
const TYPE_END = 10;
const KEY_CONSECUTIVE_START = 21;
const KEY_CONSECUTIVE_END = 41;

const UNCHANGED =
  "Se muestra según la raíz del XML, sin corregir ningún dato y sin pronunciarse sobre su validez tributaria.";

const FIELD_NAMES: Readonly<Record<IdentifierField, string>> = {
  key: "la clave",
  consecutive: "el número consecutivo",
};

function typeName(code: string): string {
  const name = CONSECUTIVE_DOCUMENT_TYPES[code];
  return name ? `${code} (${name})` : code;
}

function joinFields(fields: readonly IdentifierField[]): string {
  return fields.map((field) => FIELD_NAMES[field]).join(" ni ");
}

function typeMismatch(
  expected: string,
  found: string,
  source: string,
  documentLabel: string,
): Warning {
  return {
    code: "consecutive-type-mismatch",
    expected,
    found,
    message: `${source} indica el tipo ${typeName(found)}, pero el documento es ${documentLabel}. ${UNCHANGED}`,
  };
}

/** Contrasts a voucher's type with its consecutive number and with the consecutive inside its key. */
export function checkVoucherIdentifiers(
  type: VoucherType,
  key: string | undefined,
  consecutive: string | undefined,
): Warning[] {
  const warnings: Warning[] = [];
  const missing: IdentifierField[] = [];
  const malformed: IdentifierField[] = [];
  if (key === undefined) missing.push("key");
  else if (!KEY_PATTERN.test(key)) malformed.push("key");
  if (consecutive === undefined) missing.push("consecutive");
  else if (!CONSECUTIVE_PATTERN.test(consecutive))
    malformed.push("consecutive");

  if (missing.length > 0) {
    warnings.push({
      code: "identifiers-missing",
      fields: missing,
      message: `El XML no trae ${joinFields(missing)}, así que no se pudo contrastar con el tipo del documento.`,
    });
  }
  if (malformed.length > 0) {
    warnings.push({
      code: "identifiers-malformed",
      fields: malformed,
      message: `${joinFields(malformed).replace(/^./, (c) => c.toUpperCase())} no tiene el formato esperado (50 dígitos la clave, 20 el consecutivo), así que no se pudo contrastar.`,
    });
  }

  const documentLabel = `${type.name.toLowerCase()} (${type.code})`;
  const keyConsecutive =
    key !== undefined && KEY_PATTERN.test(key)
      ? key.slice(KEY_CONSECUTIVE_START, KEY_CONSECUTIVE_END)
      : undefined;
  const ownConsecutive =
    consecutive !== undefined && CONSECUTIVE_PATTERN.test(consecutive)
      ? consecutive
      : undefined;

  if (ownConsecutive) {
    const found = ownConsecutive.slice(TYPE_START, TYPE_END);
    if (found !== type.code) {
      warnings.push(
        typeMismatch(type.code, found, "El número consecutivo", documentLabel),
      );
    }
    if (keyConsecutive && keyConsecutive !== ownConsecutive) {
      warnings.push({
        code: "key-consecutive-mismatch",
        message: `El consecutivo que trae la clave no coincide con el número consecutivo del documento. ${UNCHANGED}`,
      });
    }
  } else if (keyConsecutive) {
    const found = keyConsecutive.slice(TYPE_START, TYPE_END);
    if (found !== type.code) {
      warnings.push(
        typeMismatch(
          type.code,
          found,
          "El consecutivo dentro de la clave",
          documentLabel,
        ),
      );
    }
  }
  return warnings;
}

/**
 * A receiver's confirmation numbers itself with type 05, 06 or 07 according to its result. Its key
 * belongs to the voucher it answers, so it is not contrasted here.
 */
export function checkConfirmationConsecutive(
  resultCode: string | undefined,
  consecutive: string | undefined,
): Warning[] {
  if (consecutive === undefined) {
    return [
      {
        code: "identifiers-missing",
        fields: ["consecutive"],
        message:
          "El XML no trae el número consecutivo de la confirmación, así que no se pudo contrastar con su resultado.",
      },
    ];
  }
  if (!CONSECUTIVE_PATTERN.test(consecutive)) {
    return [
      {
        code: "identifiers-malformed",
        fields: ["consecutive"],
        message:
          "El número consecutivo de la confirmación no tiene 20 dígitos, así que no se pudo contrastar con su resultado.",
      },
    ];
  }
  const expected =
    resultCode === undefined
      ? undefined
      : RECEIVER_MESSAGE_CONSECUTIVE_TYPES[resultCode];
  const found = consecutive.slice(TYPE_START, TYPE_END);
  if (
    resultCode === undefined ||
    expected === undefined ||
    found === expected
  ) {
    return [];
  }
  const result = describeCode(RECEIVER_MESSAGE_RESULTS, resultCode).label;
  return [
    typeMismatch(
      expected,
      found,
      "El consecutivo de la confirmación",
      `una confirmación con resultado «${result.toLowerCase()}» (tipo ${expected})`,
    ),
  ];
}
