import { describe, expect, it } from "vitest";

import type { Amount } from "@/domain/model";

import { formatDecimal, formatMoney, formatQuantity } from "./amount";
import { formatDateTime } from "./date";
import { formatIdentification } from "./identification";

const ok = (raw: string): Amount => ({ raw, value: "ok" });
const invalid = (raw: string): Amount => ({ raw, value: "invalid" });
// CLDR groups thousands with a no-break space in es-CR (U+00A0 or U+202F depending on ICU).
const plain = (text: string) => text.replace(/[\u00a0\u202f]/g, " ");

describe("formatDecimal", () => {
  it("keeps every digit up to five decimals", () => {
    expect(plain(formatDecimal(ok("12345678901234.12345")))).toBe(
      "12 345 678 901 234,12345",
    );
    expect(plain(formatDecimal(ok("12170.00000")))).toBe("12 170,00");
    expect(formatDecimal(ok("0.5"))).toBe("0,50");
  });

  it("returns an invalid value as written", () => {
    expect(formatDecimal(invalid("mil colones"))).toBe("mil colones");
  });

  it("formats quantities with only the decimals they have", () => {
    expect(formatQuantity(ok("2.000"))).toBe("2");
    expect(formatQuantity(ok("1.250"))).toBe("1,25");
  });
});

describe("formatMoney", () => {
  it.each([
    ["CRC", "12170.00000", "₡12 170,00"],
    ["USD", "508.91850", "US$508,9185"],
    ["EUR", "1500.5", "EUR 1 500,50"],
  ])("formats %s", (currency, raw, expected) => {
    expect(plain(formatMoney(ok(raw), currency)).replace("US$ ", "US$")).toBe(
      expected,
    );
  });

  it("never assumes colones without a currency", () => {
    expect(plain(formatMoney(ok("12170")))).toBe("12 170,00");
  });

  it("keeps a currency code that Intl rejects", () => {
    expect(plain(formatMoney(ok("10"), "US"))).toBe("US 10,00");
  });

  it("keeps the sign as written and returns an invalid value as written", () => {
    expect(plain(formatMoney(ok("1130.00000"), "CRC"))).not.toContain("-");
    expect(formatMoney(invalid(""), "CRC")).toBe("");
  });
});

describe("formatDateTime", () => {
  it.each([
    ["2026-12-15T10:30:00-06:00", "15/12/2026 10:30:00 (UTC-06:00)"],
    ["2026-12-15T10:30:00.123+02:00", "15/12/2026 10:30:00 (UTC+02:00)"],
    ["2026-12-15T10:30Z", "15/12/2026 10:30 (UTC)"],
    ["2026-12-15T10:30:00", "15/12/2026 10:30:00"],
    ["2026-12-15", "15/12/2026"],
    ["15 de diciembre", "15 de diciembre"],
  ])("shows %s with its original offset", (value, expected) => {
    expect(formatDateTime(value)).toBe(expected);
  });
});

describe("formatIdentification", () => {
  it.each([
    ["109990777", "01", "1-0999-0777"],
    ["3101999001", "02", "3-101-999001"],
    ["155812345678", "03", "155812345678"],
    ["3101999001", undefined, "3101999001"],
    ["31019990", "02", "31019990"],
    ["3-101-ABC123", "02", "3-101-ABC123"],
  ])("formats %s of type %s", (number, type, expected) => {
    expect(formatIdentification(number, type)).toBe(expected);
  });
});
