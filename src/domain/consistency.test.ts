import { describe, expect, it } from "vitest";

import { consecutive, key } from "@/fixtures/shared";

import { voucherTypeByCode, type VoucherType } from "./catalog";
import {
  checkConfirmationConsecutive,
  checkVoucherIdentifiers,
} from "./consistency";

function typeOf(code: string): VoucherType {
  const type = voucherTypeByCode(code);
  if (!type) throw new Error(code);
  return type;
}

const codes = (warnings: { code: string }[]) => warnings.map((w) => w.code);

describe("checkVoucherIdentifiers", () => {
  const invoice = typeOf("01");
  const own = consecutive("01", 5);

  it("accepts a key and consecutive that agree with the type", () => {
    expect(checkVoucherIdentifiers(invoice, key(own), own)).toEqual([]);
  });

  it("reads the type from the key when the consecutive is absent", () => {
    const warnings = checkVoucherIdentifiers(
      invoice,
      key(consecutive("04", 5)),
      undefined,
    );
    expect(codes(warnings)).toEqual([
      "identifiers-missing",
      "consecutive-type-mismatch",
    ]);
    expect(warnings[1]).toMatchObject({ expected: "01", found: "04" });
    expect(warnings[1]?.message).toContain("consecutivo dentro de la clave");
  });

  it("does not flag the key's type when it agrees", () => {
    expect(codes(checkVoucherIdentifiers(invoice, key(own), "12"))).toEqual([
      "identifiers-malformed",
    ]);
  });

  it("names a type code it does not know by its digits", () => {
    const warnings = checkVoucherIdentifiers(
      invoice,
      undefined,
      consecutive("77", 1),
    );
    expect(warnings[1]?.message).toContain("tipo 77,");
  });

  it("reports both a type mismatch and a key mismatch", () => {
    const note = consecutive("03", 1);
    expect(codes(checkVoucherIdentifiers(invoice, key(own), note))).toEqual([
      "consecutive-type-mismatch",
      "key-consecutive-mismatch",
    ]);
  });
});

describe("checkConfirmationConsecutive", () => {
  it.each([
    ["1", "05"],
    ["2", "06"],
    ["3", "07"],
  ])("accepts result %s with type %s", (result, type) => {
    expect(checkConfirmationConsecutive(result, consecutive(type, 1))).toEqual(
      [],
    );
  });

  it("does not contrast an unknown or absent result", () => {
    expect(checkConfirmationConsecutive("9", consecutive("05", 1))).toEqual([]);
    expect(
      checkConfirmationConsecutive(undefined, consecutive("05", 1)),
    ).toEqual([]);
  });

  it("warns about a missing or malformed consecutive", () => {
    expect(codes(checkConfirmationConsecutive("1", undefined))).toEqual([
      "identifiers-missing",
    ]);
    expect(codes(checkConfirmationConsecutive("1", "0010000105"))).toEqual([
      "identifiers-malformed",
    ]);
  });

  it("names the result it contradicts", () => {
    const [warning] = checkConfirmationConsecutive("3", consecutive("05", 1));
    expect(warning).toMatchObject({ expected: "07", found: "05" });
    expect(warning?.message).toContain("«rechazo»");
  });
});
