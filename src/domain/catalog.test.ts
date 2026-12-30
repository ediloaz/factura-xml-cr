import { describe, expect, it } from "vitest";

import {
  DOCUMENT_TYPES,
  MESSAGE_TYPES,
  VOUCHER_TYPES,
  voucherTypeByCode,
} from "./catalog";

// The `targetNamespace` of each official v4.4 XSD, copied verbatim.
const OFFICIAL_NAMESPACES = {
  FacturaElectronica:
    "https://cdn.comprobanteselectronicos.go.cr/xml-schemas/v4.4/facturaElectronica",
  NotaDebitoElectronica:
    "https://cdn.comprobanteselectronicos.go.cr/xml-schemas/v4.4/notaDebitoElectronica",
  NotaCreditoElectronica:
    "https://cdn.comprobanteselectronicos.go.cr/xml-schemas/v4.4/notaCreditoElectronica",
  TiqueteElectronico:
    "https://cdn.comprobanteselectronicos.go.cr/xml-schemas/v4.4/tiqueteElectronico",
  FacturaElectronicaCompra:
    "https://cdn.comprobanteselectronicos.go.cr/xml-schemas/v4.4/facturaElectronicaCompra",
  FacturaElectronicaExportacion:
    "https://cdn.comprobanteselectronicos.go.cr/xml-schemas/v4.4/facturaElectronicaExportacion",
  ReciboElectronicoPago:
    "https://cdn.comprobanteselectronicos.go.cr/xml-schemas/v4.4/reciboElectronicoPago",
  MensajeReceptor:
    "https://cdn.comprobanteselectronicos.go.cr/xml-schemas/v4.4/mensajeReceptor",
  MensajeHacienda:
    "https://cdn.comprobanteselectronicos.go.cr/xml-schemas/v4.4/mensajeHacienda",
};

describe("document catalog", () => {
  it("matches the namespace of every official schema", () => {
    expect(
      Object.fromEntries(
        DOCUMENT_TYPES.map((type) => [type.kind, type.namespace]),
      ),
    ).toEqual(OFFICIAL_NAMESPACES);
  });

  it("lists the seven vouchers by code, without the confirmation codes", () => {
    const codes = VOUCHER_TYPES.map((type) => type.code);
    expect(codes).toEqual(["01", "02", "03", "04", "08", "09", "10"]);
    for (const code of ["05", "06", "07"]) {
      expect(voucherTypeByCode(code)).toBeUndefined();
    }
    expect(MESSAGE_TYPES.map((type) => type.kind)).toEqual([
      "MensajeReceptor",
      "MensajeHacienda",
    ]);
  });

  it.each([
    ["01", "Factura electrónica", "Total de la factura"],
    ["02", "Nota de débito electrónica", "Monto de la nota de débito"],
    ["03", "Nota de crédito electrónica", "Monto de la nota de crédito"],
    ["04", "Tiquete electrónico", "Total del tiquete"],
    ["08", "Factura electrónica de compra", "Total de la compra"],
    ["09", "Factura electrónica de exportación", "Total de la exportación"],
    ["10", "Recibo electrónico de pago", "Monto del pago"],
  ])("names %s and labels its amount", (code, name, amountLabel) => {
    expect(voucherTypeByCode(code)).toMatchObject({ name, amountLabel });
  });

  it("gives each voucher its own description and unique sections", () => {
    const descriptions = new Set(VOUCHER_TYPES.map((type) => type.description));
    expect(descriptions.size).toBe(7);
    for (const type of VOUCHER_TYPES) {
      expect(new Set(type.sections).size).toBe(type.sections.length);
      expect(type.required).toContain("total");
    }
  });
});
