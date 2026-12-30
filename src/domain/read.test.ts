import { describe, expect, it, vi } from "vitest";

import {
  FACTURA_COMPLETA,
  FACTURA_CON_PREFIJO,
  FACTURA_CRC,
  FACTURA_FIRMADA,
  FACTURA_KEY,
  FACTURA_MINIMA,
  FACTURA_USD,
} from "@/fixtures/facturas";
import { DEMO_EXAMPLES } from "@/fixtures/index";
import {
  CLAVE_DISCORDANTE,
  CON_DTD,
  CON_ENTITY,
  CONSECUTIVO_INCOMPATIBLE,
  conBom,
  crearXmlExcesivo,
  DEMASIADO_PROFUNDO,
  FACTURA_CON_CAMPO_AJENO,
  HTML_SIN_DOCTYPE,
  IDENTIFICADORES_MAL_FORMADOS,
  LATIN1_BYTES,
  LECTURA_PARCIAL,
  MAL_FORMADO,
  MONTOS_INVALIDOS,
  NAMESPACE_AJENO,
  NAMESPACE_DE_OTRO_TIPO,
  PDF_BYTES,
  RAIZ_DESCONOCIDA,
  RAIZ_DESCONOCIDA_V43,
  SIN_IDENTIFICADORES,
  SIN_NAMESPACE,
  SOLO_ESPACIOS,
  TEXTO_CON_MARCADO,
  TEXTO_HTML,
  TEXTO_PLANO,
  VACIO,
  VERSION_42,
  VERSION_43,
  ZIP_BYTES,
} from "@/fixtures/invalidos";
import {
  MENSAJE_HACIENDA_ACEPTACION,
  MENSAJE_HACIENDA_RECHAZO,
  MENSAJE_RECEPTOR_ACEPTACION,
  MENSAJE_RECEPTOR_CONSECUTIVO_INCOMPATIBLE,
  MENSAJE_RECEPTOR_PARCIAL,
  MENSAJE_RECEPTOR_RECHAZO,
} from "@/fixtures/mensajes";
import { NOTA_CREDITO, NOTA_DEBITO } from "@/fixtures/notas";
import {
  EXPORTACION_MERCANCIA,
  EXPORTACION_SERVICIOS,
  FACTURA_COMPRA,
  RECIBO_PAGO,
  SUPPLIER_ID,
  TIQUETE,
} from "@/fixtures/otros-comprobantes";
import { ISSUER_ID } from "@/fixtures/shared";

import { MESSAGE_TYPES, VOUCHER_TYPES, type VoucherKind } from "./catalog";
import type { Amount, ParsedDocument, VoucherDocument } from "./model";
import { readXmlFile, readXmlText } from "./read";
import type { ReadErrorCode } from "./result";

function read(xml: string) {
  const result = readXmlText(xml);
  if (!result.ok)
    throw new Error(`expected a document, got ${result.error.code}`);
  return result;
}

function voucher<K extends VoucherKind>(xml: string, kind: K) {
  const { document, warnings } = read(xml);
  if (document.kind !== kind)
    throw new Error(`expected ${kind}, got ${document.kind}`);
  return {
    document: document as Extract<VoucherDocument, { kind: K }>,
    warnings,
  };
}

function errorCode(xml: string): ReadErrorCode | undefined {
  const result = readXmlText(xml);
  return result.ok ? undefined : result.error.code;
}

const ok = (raw: string): Amount => ({ raw, value: "ok" });

function collectAmounts(value: unknown, found: Amount[] = []): Amount[] {
  if (Array.isArray(value)) {
    value.forEach((item) => collectAmounts(item, found));
  } else if (value && typeof value === "object") {
    if ("raw" in value && "value" in value) found.push(value as Amount);
    else if (!("family" in value && "namespace" in value)) {
      Object.values(value).forEach((item) => collectAmounts(item, found));
    }
  }
  return found;
}

const FORMATS = [
  { xml: FACTURA_CRC, kind: "FacturaElectronica", code: "01" },
  { xml: NOTA_DEBITO, kind: "NotaDebitoElectronica", code: "02" },
  { xml: NOTA_CREDITO, kind: "NotaCreditoElectronica", code: "03" },
  { xml: TIQUETE, kind: "TiqueteElectronico", code: "04" },
  { xml: FACTURA_COMPRA, kind: "FacturaElectronicaCompra", code: "08" },
  {
    xml: EXPORTACION_MERCANCIA,
    kind: "FacturaElectronicaExportacion",
    code: "09",
  },
  { xml: RECIBO_PAGO, kind: "ReciboElectronicoPago", code: "10" },
  {
    xml: MENSAJE_RECEPTOR_ACEPTACION,
    kind: "MensajeReceptor",
    code: undefined,
  },
  {
    xml: MENSAJE_HACIENDA_ACEPTACION,
    kind: "MensajeHacienda",
    code: undefined,
  },
] as const;

const ALL_VALID = [
  ...FORMATS.map((format) => format.xml),
  FACTURA_FIRMADA,
  FACTURA_CON_PREFIJO,
  FACTURA_USD,
  FACTURA_COMPLETA,
  FACTURA_MINIMA,
  EXPORTACION_SERVICIOS,
  MENSAJE_RECEPTOR_PARCIAL,
  MENSAJE_RECEPTOR_RECHAZO,
  MENSAJE_HACIENDA_RECHAZO,
];

describe("the nine formats", () => {
  it.each(FORMATS)(
    "reads $kind by its root and namespace",
    ({ xml, kind, code }) => {
      const { document, warnings } = read(xml);
      const type = [...VOUCHER_TYPES, ...MESSAGE_TYPES].find(
        (entry) => entry.kind === kind,
      );
      expect(document.kind).toBe(kind);
      expect(document.type).toBe(type);
      expect(document.type.name).not.toBe("");
      expect(document.type.description).not.toBe("");
      if (code)
        expect(document.type).toMatchObject({ family: "voucher", code });
      else expect(document.type.family).toBe("message");
      expect(warnings).toEqual([]);
    },
  );

  it.each(ALL_VALID)("keeps every amount exactly as written (#%#)", (xml) => {
    const amounts = collectAmounts(read(xml).document);
    expect(amounts.length).toBeGreaterThan(0);
    for (const amount of amounts) {
      expect(amount.value).toBe("ok");
      expect(amount.raw.startsWith("-")).toBe(false);
      expect(xml).toContain(`>${amount.raw}<`);
    }
  });
});

describe("FacturaElectronica", () => {
  it("returns the demo amounts without recalculating them", () => {
    const { document } = voucher(FACTURA_CRC, "FacturaElectronica");
    expect(document.summary?.amounts).toMatchObject({
      TotalVenta: ok("12000.00000"),
      TotalDescuentos: ok("1000.00000"),
      TotalVentaNeta: ok("11000.00000"),
      TotalImpuesto: ok("1170.00000"),
      TotalComprobante: ok("12170.00000"),
    });
    expect(document.summary?.currency).toEqual({
      code: "CRC",
      exchangeRate: ok("1.00000"),
    });
    const [taxed, exempt] = document.lines;
    expect(taxed).toMatchObject({
      quantity: ok("2.000"),
      unitPrice: ok("5000.00000"),
      discounts: [
        { amount: ok("1000.00000"), code: { code: "06", known: true } },
      ],
      taxes: [
        {
          amount: ok("1170.00000"),
          ivaRate: { code: "08", label: "Tarifa general 13 %" },
        },
      ],
      lineTotal: ok("10170.00000"),
    });
    expect(exempt).toMatchObject({
      taxes: [
        {
          ivaRate: { code: "10", label: "Tarifa exenta" },
          amount: ok("0.00000"),
        },
      ],
      lineTotal: ok("2000.00000"),
    });
    expect(document.summary?.payments).toEqual([
      {
        method: { code: "06", label: "SINPE Móvil", known: true },
        amount: ok("12170.00000"),
      },
    ]);
    expect(document.issuer).toMatchObject({
      name: "Comercializadora Ficticia del Valle S.A.",
      identification: {
        type: { code: "02", label: "Cédula jurídica" },
        number: ISSUER_ID,
      },
      location: { province: "1", canton: "01", district: "01" },
      phone: { countryCode: "506", number: "22220000" },
      emails: ["facturas@ejemplo.test"],
    });
    expect(document.saleCondition).toEqual({
      code: "01",
      label: "Contado",
      known: true,
    });
    expect(document.issuedAt).toBe("2026-12-15T10:30:00-06:00");
  });

  it("keeps key and consecutive as strings with their leading zeros", () => {
    const { document } = voucher(FACTURA_CRC, "FacturaElectronica");
    expect(document.key).toBe(FACTURA_KEY);
    expect(document.key).toHaveLength(50);
    expect(document.consecutive).toBe("00100001010000000001");
  });

  it("ignores the signature and the voucher-named elements nested in it", () => {
    expect(read(FACTURA_FIRMADA).document).toEqual(read(FACTURA_CRC).document);
  });

  it("reads the same with a prefix as with a default namespace", () => {
    expect(FACTURA_CON_PREFIJO).toContain("<fe:FacturaElectronica");
    expect(read(FACTURA_CON_PREFIJO).document).toEqual(
      read(FACTURA_CRC).document,
    );
  });

  it("stays an invoice in dollars and for a customer abroad", () => {
    const { document } = voucher(FACTURA_USD, "FacturaElectronica");
    expect(document.summary?.currency).toEqual({
      code: "USD",
      exchangeRate: ok("507.12345"),
    });
    expect(document.receiver).toMatchObject({
      identification: {
        type: { code: "05", label: "Extranjero no domiciliado" },
      },
      foreignAddress: "44 Example Street, Ciudad de Panamá, Panamá",
    });
    expect(document.lines[0]).toMatchObject({
      unitPrice: ok("150.12345"),
      commercialCodes: [{ type: { code: "04" }, code: "0004567" }],
    });
  });

  it("reads several taxes, an exemption, other charges and payments", () => {
    const { document } = voucher(FACTURA_COMPLETA, "FacturaElectronica");
    expect(document.saleCondition?.label).toBe("Crédito");
    expect(document.creditTerm).toBe("30");
    expect(document.receiverActivity).toBe("471100");
    expect(document.lines[0]?.taxes.map((tax) => tax.code?.code)).toEqual([
      "02",
      "01",
    ]);
    expect(document.lines[1]?.taxes[0]?.exemption).toMatchObject({
      documentType: { code: "03", label: "Autorizado por ley especial" },
      number: "AL-00012345-26",
      institution: { code: "01", label: "Ministerio de Hacienda" },
      rate: "13.00",
      amount: ok("1950.00000"),
    });
    expect(document.otherCharges).toHaveLength(2);
    expect(document.otherCharges[1]).toMatchObject({
      type: { code: "04", label: "Cobro de un tercero" },
      thirdPartyIdentification: { number: "3101999003" },
      thirdPartyName: "Transportes Ficticios del Sur S.A.",
      amount: ok("1250.00000"),
    });
    expect(document.summary?.taxBreakdown).toHaveLength(2);
    expect(
      document.summary?.payments.map((payment) => payment.method?.code),
    ).toEqual(["02", "06"]);
    expect(document.summary?.amounts.TotalComprobante).toEqual(
      ok("44610.00000"),
    );
  });

  it("tells a declared zero from an absent value", () => {
    const { document, warnings } = voucher(
      FACTURA_MINIMA,
      "FacturaElectronica",
    );
    expect(document.summary?.amounts.TotalDescuentos).toEqual(ok("0.00000"));
    expect(document.summary?.amounts.TotalOtrosCargos).toBeUndefined();
    expect(document.issuer?.phone).toBeUndefined();
    expect(document.issuer?.commercialName).toBeUndefined();
    expect(document.receiver?.emails).toEqual([]);
    expect(document.summary?.payments).toEqual([]);
    expect(document.lines[0]?.discounts).toEqual([]);
    expect(warnings).toEqual([]);
  });

  it("ignores a field its schema does not define", () => {
    const { document } = voucher(FACTURA_CON_CAMPO_AJENO, "FacturaElectronica");
    expect(document.lines[0]?.tariffHeading).toBeUndefined();
  });
});

describe("adjustment notes", () => {
  it("keeps every reference of a debit note in order, with the 'other' fields", () => {
    const { document } = voucher(NOTA_DEBITO, "NotaDebitoElectronica");
    expect(document.references).toEqual([
      {
        documentType: { code: "01", label: "Factura electrónica", known: true },
        number: FACTURA_KEY,
        issuedAt: "2026-12-15T10:30:00-06:00",
        code: { code: "02", label: "Corrige monto", known: true },
        reason: "Se agrega el envío que no se cobró en la factura",
      },
      {
        documentType: { code: "99", label: "Otros", known: true },
        documentTypeOther: "Orden de compra",
        number: "OC-2026-0098",
        issuedAt: "2026-12-01T00:00:00-06:00",
        code: { code: "99", label: "Otros", known: true },
        codeOther: "Condición pactada en la orden",
        reason: "Cargo previsto en la orden de compra",
      },
    ]);
  });

  it("reads a credit note that references an export invoice as type 19", () => {
    const { document } = voucher(NOTA_CREDITO, "NotaCreditoElectronica");
    expect(document.type.sections.slice(0, 2)).toEqual([
      "adjustment",
      "references",
    ]);
    expect(
      document.references.map((reference) => reference.documentType?.code),
    ).toEqual(["19", "06"]);
    expect(document.references[0]?.documentType?.label).toBe(
      "Factura electrónica de exportación",
    );
    expect(document.references[0]?.code?.label).toBe(
      "Corrige monto por error material",
    );
    expect(document.summary?.amounts.TotalComprobante).toEqual(
      ok("1130.00000"),
    );
  });
});

describe("other vouchers", () => {
  it("reads a ticket without a receiver and without warnings", () => {
    const { document, warnings } = voucher(TIQUETE, "TiqueteElectronico");
    expect(document.receiver).toBeUndefined();
    expect(warnings).toEqual([]);
  });

  it("keeps supplier and buyer in the roles of a purchase invoice", () => {
    const { document } = voucher(FACTURA_COMPRA, "FacturaElectronicaCompra");
    expect(document.type.partyLabels).toEqual({
      issuer: "Proveedor",
      receiver: "Comprador",
    });
    expect(document.issuer?.identification?.number).toBe(SUPPLIER_ID);
    expect(document.receiver?.identification?.number).toBe(ISSUER_ID);
    expect(document.issuerActivity).toBeUndefined();
    expect(document.receiverActivity).toBe("692000");
    expect(document.references[0]?.documentType?.code).toBe("14");
  });

  it("reads the tariff heading of exported goods and none for services", () => {
    const goods = voucher(
      EXPORTACION_MERCANCIA,
      "FacturaElectronicaExportacion",
    ).document;
    const services = voucher(
      EXPORTACION_SERVICIOS,
      "FacturaElectronicaExportacion",
    ).document;
    expect(goods.lines[0]?.tariffHeading).toBe("090111000000");
    expect(services.lines[0]?.tariffHeading).toBeUndefined();
    expect(goods.receiver).toMatchObject({
      name: "Northwind Ficticious Imports LLC",
      foreignAddress: "1200 Example Avenue, Miami, FL, Estados Unidos",
    });
    expect(goods.receiver?.identification).toBeUndefined();
    expect(goods.summary?.currency?.code).toBe("USD");
  });

  it("reads a payment receipt with its reference and instalment", () => {
    const { document } = voucher(RECIBO_PAGO, "ReciboElectronicoPago");
    expect(document.type.sections).not.toContain("otherCharges");
    expect(document.type.sections[0]).toBe("references");
    expect(document.saleCondition?.label).toBe(
      "Pago de venta a crédito en IVA hasta 90 días (artículo 27, LIVA)",
    );
    expect(document.references[0]).toMatchObject({
      documentType: { code: "01" },
      number: FACTURA_KEY,
      code: { code: "17", label: "Pago a comprobante electrónico" },
    });
    expect(document.lines[0]?.detail).toBe("Abono de la cuota 2 de 3");
    expect(document.lines[0]?.quantity).toBeUndefined();
    expect(document.otherCharges).toEqual([]);
    expect(document.summary?.amounts.TotalComprobante).toEqual(
      ok("56500.00000"),
    );
  });
});

describe("messages", () => {
  it.each([
    [MENSAJE_RECEPTOR_ACEPTACION, "1", "Aceptación", "05"],
    [MENSAJE_RECEPTOR_PARCIAL, "2", "Aceptación parcial", "06"],
    [MENSAJE_RECEPTOR_RECHAZO, "3", "Rechazo", "07"],
  ])(
    "reads a receiver's confirmation (%#)",
    (xml, code, label, consecutiveType) => {
      const { document, warnings } = read(xml);
      expect(document).toMatchObject({
        family: "message",
        kind: "MensajeReceptor",
        result: { code, label, known: true },
        issuerId: ISSUER_ID,
      });
      expect(
        document.kind === "MensajeReceptor" &&
          document.consecutive?.slice(8, 10),
      ).toBe(consecutiveType);
      expect(document).not.toHaveProperty("lines");
      expect(warnings).toEqual([]);
    },
  );

  it("links the acceptance to the invoice it answers by its key", () => {
    const { document } = read(MENSAJE_RECEPTOR_ACEPTACION);
    expect(document).toMatchObject({
      key: FACTURA_KEY,
      invoiceTotal: ok("12170.00000"),
      taxCondition: { code: "01", label: "Genera crédito IVA" },
    });
  });

  it("warns when the confirmation's consecutive contradicts its result", () => {
    const { document, warnings } = read(
      MENSAJE_RECEPTOR_CONSECUTIVO_INCOMPATIBLE,
    );
    expect(document.kind).toBe("MensajeReceptor");
    expect(warnings).toMatchObject([
      { code: "consecutive-type-mismatch", expected: "05", found: "07" },
    ]);
  });

  it("reads a message partially when a relevant field is missing", () => {
    const receiver = read(
      MENSAJE_RECEPTOR_ACEPTACION.replace(/\s*<Mensaje>1<\/Mensaje>/, ""),
    );
    expect(receiver.warnings).toMatchObject([
      { code: "partial", missing: ["el resultado de la confirmación"] },
    ]);
    const hacienda = read(
      MENSAJE_HACIENDA_RECHAZO.replace(
        /\s*<TotalFactura>[^<]*<\/TotalFactura>/,
        "",
      )
        .replace(/\s*<NombreReceptor>[^<]*<\/NombreReceptor>/, "")
        .replace(
          /\s*<TipoIdentificacionReceptor>[^<]*<\/TipoIdentificacionReceptor>/,
          "",
        )
        .replace(/\s*<NumeroCedulaReceptor>[^<]*<\/NumeroCedulaReceptor>/, ""),
    );
    expect(hacienda.document).toMatchObject({ receiver: undefined });
    expect(hacienda.warnings).toMatchObject([
      { code: "partial", missing: ["el total de la factura"] },
    ]);
  });

  it.each([
    [MENSAJE_HACIENDA_ACEPTACION, "1", "Aceptado", "aceptado"],
    [MENSAJE_HACIENDA_RECHAZO, "3", "Rechazado", "rechazado"],
  ])(
    "reads Hacienda's answer as the state the XML states (%#)",
    (xml, code, label, text) => {
      const { document } = read(xml);
      expect(document).toMatchObject({
        kind: "MensajeHacienda",
        state: { code, label },
        stateText: text,
        issuer: { identification: { type: { code: "02" }, number: ISSUER_ID } },
      });
      expect(JSON.stringify(document)).not.toMatch(/"0[567]"|parcial/i);
    },
  );
});

describe("detection", () => {
  it.each([
    [NAMESPACE_AJENO, "namespace-mismatch"],
    [SIN_NAMESPACE, "namespace-mismatch"],
    [NAMESPACE_DE_OTRO_TIPO, "namespace-mismatch"],
    [VERSION_43, "unsupported-version"],
    [VERSION_42, "unsupported-version"],
    [RAIZ_DESCONOCIDA, "unknown-root"],
    [RAIZ_DESCONOCIDA_V43, "unsupported-version"],
  ])("rejects an incompatible root or namespace (%#)", (xml, code) => {
    expect(errorCode(xml)).toBe(code);
  });

  it("names the version it found", () => {
    const result = readXmlText(VERSION_43);
    expect(!result.ok && result.error).toMatchObject({
      detected: { localName: "FacturaElectronica", version: "4.3" },
      title: expect.stringContaining("4.3"),
    });
  });

  it("never trusts the file name", async () => {
    const credit = await readXmlFile(
      new File([FACTURA_CRC], "nota-de-credito.xml"),
    );
    const invoice = await readXmlFile(new File([NOTA_CREDITO], "factura.xml"));
    expect(credit.ok && credit.document.kind).toBe("FacturaElectronica");
    expect(invoice.ok && invoice.document.kind).toBe("NotaCreditoElectronica");
  });
});

describe("rejections", () => {
  it.each([
    [CON_DTD, "dtd"],
    [CON_ENTITY, "dtd"],
    [TEXTO_HTML, "html"],
    [HTML_SIN_DOCTYPE, "html"],
    [VACIO, "empty"],
    [SOLO_ESPACIOS, "empty"],
    [MAL_FORMADO, "malformed"],
    [TEXTO_PLANO, "malformed"],
    [DEMASIADO_PROFUNDO, "limits"],
  ])("rejects text with its own code (%#)", (xml, code) => {
    const result = readXmlText(xml);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe(code);
    expect(result.error.title).not.toBe("");
    expect(result.error.hint).not.toBe("");
  });

  it.each([
    [PDF_BYTES, "pdf"],
    [ZIP_BYTES, "zip"],
    [LATIN1_BYTES, "encoding"],
    [new Uint8Array(), "empty"],
  ])("rejects a file with its own code (%#)", async (bytes, code) => {
    const result = await readXmlFile(
      new File([bytes as Uint8Array<ArrayBuffer>], "factura.xml"),
    );
    expect(!result.ok && result.error.code).toBe(code);
  });

  it("rejects more than 5 MiB before reading the file", async () => {
    const file = new File([crearXmlExcesivo()], "grande.xml");
    const arrayBuffer = vi.spyOn(file, "arrayBuffer");
    const result = await readXmlFile(file);
    expect(!result.ok && result.error.code).toBe("too-large");
    expect(arrayBuffer).not.toHaveBeenCalled();
    expect(errorCode(crearXmlExcesivo())).toBe("too-large");
  });

  it("reports a file that cannot be read", async () => {
    const file = new File(["<a/>"], "a.xml");
    vi.spyOn(file, "arrayBuffer").mockRejectedValue(new Error("gone"));
    const result = await readXmlFile(file);
    expect(!result.ok && result.error.code).toBe("read-failed");
  });

  it("reads a UTF-8 file with a byte order mark", async () => {
    const bytes = conBom(FACTURA_CRC) as Uint8Array<ArrayBuffer>;
    const result = await readXmlFile(new File([bytes], "factura.xml"));
    expect(result.ok && result.document.kind).toBe("FacturaElectronica");
  });

  it("reads text passed directly", async () => {
    const result = await readXmlFile(TIQUETE);
    expect(result.ok && result.document.kind).toBe("TiqueteElectronico");
  });
});

describe("consistency and partial reading", () => {
  it("warns about a consecutive of another type without changing the type", () => {
    const { document, warnings } = read(CONSECUTIVO_INCOMPATIBLE);
    expect(document.kind).toBe("FacturaElectronica");
    expect(warnings).toMatchObject([
      { code: "consecutive-type-mismatch", expected: "01", found: "03" },
    ]);
    expect(warnings[0]?.message).toContain("Nota de crédito electrónica");
  });

  it("warns when the key carries another consecutive", () => {
    const { document, warnings } = read(CLAVE_DISCORDANTE);
    expect(document.kind).toBe("FacturaElectronica");
    expect(warnings.map((warning) => warning.code)).toEqual([
      "key-consecutive-mismatch",
    ]);
  });

  it("gives missing identifiers a warning of their own", () => {
    const { document, warnings } = read(SIN_IDENTIFICADORES);
    expect(document.kind).toBe("FacturaElectronica");
    expect(warnings).toMatchObject([
      { code: "identifiers-missing", fields: ["key", "consecutive"] },
    ]);
  });

  it("does not contrast identifiers that are not well formed", () => {
    const { warnings } = read(IDENTIFICADORES_MAL_FORMADOS);
    expect(warnings).toMatchObject([
      { code: "identifiers-malformed", fields: ["key", "consecutive"] },
    ]);
  });

  it("reads what it can and says what is missing", () => {
    const { document, warnings } = voucher(
      LECTURA_PARCIAL,
      "FacturaElectronica",
    );
    expect(document.receiver).toBeUndefined();
    expect(document.summary?.currency).toBeUndefined();
    expect(warnings.map((warning) => warning.code)).toEqual([
      "partial",
      "currency-missing",
    ]);
    expect(warnings[0]).toMatchObject({
      missing: ["el total del comprobante", "los datos del receptor"],
    });
  });

  it("marks values that are not decimals as invalid", () => {
    const { document } = voucher(MONTOS_INVALIDOS, "FacturaElectronica");
    expect(document.summary?.amounts.TotalVenta).toEqual({
      raw: "mil colones",
      value: "invalid",
    });
    expect(document.summary?.amounts.TotalVentaNeta).toEqual({
      raw: "",
      value: "invalid",
    });
  });

  it("keeps markup inside values as plain text", () => {
    const { document } = voucher(TEXTO_CON_MARCADO, "FacturaElectronica");
    expect(document.lines[0]?.detail).toBe(
      "<img src=x onerror=alert(1)> Asesoría",
    );
    expect(document.receiver?.name).toBe("<script>alert('x')</script> María");
  });
});

describe("demo examples", () => {
  it("offers the nine formats, each detected as the kind it declares", async () => {
    expect(new Set(DEMO_EXAMPLES.map((example) => example.id)).size).toBe(9);
    const kinds: ParsedDocument["kind"][] = [];
    for (const example of DEMO_EXAMPLES) {
      const { document } = read(await example.load());
      expect(document.kind).toBe(example.kind);
      kinds.push(document.kind);
    }
    expect(new Set(kinds).size).toBe(9);
  });
});
