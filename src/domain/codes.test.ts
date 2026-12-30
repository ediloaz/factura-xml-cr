import { describe, expect, it } from "vitest";

import {
  CONSECUTIVE_DOCUMENT_TYPES,
  describeCode,
  IDENTIFICATION_TYPES,
  REFERENCE_CODES,
  REFERENCE_DOCUMENT_TYPES,
  UNKNOWN_CODE_LABEL,
} from "./codes";

describe("describeCode", () => {
  it("labels a known code", () => {
    expect(describeCode(IDENTIFICATION_TYPES, "03")).toEqual({
      code: "03",
      label: "DIMEX",
      known: true,
    });
  });

  it.each(["07", "1", "toString", "__proto__"])(
    "keeps the unknown code %j with a neutral label",
    (code) => {
      expect(describeCode(IDENTIFICATION_TYPES, code)).toEqual({
        code,
        label: UNKNOWN_CODE_LABEL,
        known: false,
      });
    },
  );
});

describe("reference catalogs", () => {
  it("separates the document type of a reference from the voucher codes", () => {
    expect(REFERENCE_DOCUMENT_TYPES["09"]).toBe("Devolución de mercadería");
    expect(REFERENCE_DOCUMENT_TYPES["19"]).toBe(
      "Factura electrónica de exportación",
    );
    expect(REFERENCE_DOCUMENT_TYPES["20"]).toBe("Recibo electrónico de pago");
    expect(CONSECUTIVE_DOCUMENT_TYPES["09"]).toBe(
      "Factura electrónica de exportación",
    );
  });

  it("includes the reference codes added in 2026", () => {
    expect(Object.keys(REFERENCE_CODES)).toEqual(
      expect.arrayContaining(["13", "14", "15", "16", "17"]),
    );
    expect(REFERENCE_CODES["03"]).toBeUndefined();
  });
});
