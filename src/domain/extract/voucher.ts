import type { NodeReader } from "@/xml/reader";

import type { RequiredPart, VoucherKind, VoucherType } from "../catalog";
import {
  DISCOUNT_CODES,
  EXEMPTION_DOCUMENT_TYPES,
  EXEMPTION_INSTITUTIONS,
  IVA_RATES,
  OTHER_CHARGE_TYPES,
  PAYMENT_METHODS,
  PRODUCT_CODE_TYPES,
  REFERENCE_CODES,
  REFERENCE_DOCUMENT_TYPES,
  SALE_CONDITIONS,
  TAX_CODES,
} from "../codes";
import { checkVoucherIdentifiers } from "../consistency";
import {
  SUMMARY_FIELDS,
  type Amount,
  type Discount,
  type Exemption,
  type Line,
  type LineTax,
  type OtherCharge,
  type Payment,
  type Reference,
  type Summary,
  type SummaryField,
  type TaxBreakdown,
  type VoucherDocument,
} from "../model";
import type { Warning } from "../result";
import {
  amountAt,
  codeAt,
  compact,
  readIdentification,
  readParty,
  textAt,
} from "./fields";

/** What each schema adds to or removes from the shared voucher structure. */
interface VoucherVariant {
  /** `LineaDetalle/PartidaArancelaria`. */
  readonly tariffHeading: boolean;
  /** `Impuesto/MontoExportacion`. */
  readonly exportAmount: boolean;
  /** `OtrosCargos`. */
  readonly otherCharges: boolean;
}

const SHARED: VoucherVariant = {
  tariffHeading: false,
  exportAmount: false,
  otherCharges: true,
};
const WITH_EXPORT_DETAIL: VoucherVariant = {
  tariffHeading: true,
  exportAmount: true,
  otherCharges: true,
};

const VARIANTS: Readonly<Record<VoucherKind, VoucherVariant>> = {
  FacturaElectronica: SHARED,
  NotaDebitoElectronica: WITH_EXPORT_DETAIL,
  NotaCreditoElectronica: WITH_EXPORT_DETAIL,
  TiqueteElectronico: SHARED,
  FacturaElectronicaCompra: SHARED,
  FacturaElectronicaExportacion: WITH_EXPORT_DETAIL,
  ReciboElectronicoPago: { ...SHARED, otherCharges: false },
};

const PART_LABELS: Readonly<Record<RequiredPart, string>> = {
  issuedAt: "la fecha de emisión",
  issuer: "los datos del emisor",
  receiver: "los datos del receptor",
  lines: "el detalle de líneas",
  summary: "el resumen de montos",
  total: "el total del comprobante",
  currency: "la moneda",
  references: "los documentos de referencia",
};

function readExemption(reader: NodeReader | undefined): Exemption | undefined {
  if (!reader) return undefined;
  return compact<Exemption>({
    documentType: codeAt(reader, EXEMPTION_DOCUMENT_TYPES, "TipoDocumentoEX1"),
    documentTypeOther: textAt(reader, "TipoDocumentoOTRO"),
    number: textAt(reader, "NumeroDocumento"),
    article: textAt(reader, "Articulo"),
    clause: textAt(reader, "Inciso"),
    institution: codeAt(reader, EXEMPTION_INSTITUTIONS, "NombreInstitucion"),
    institutionOther: textAt(reader, "NombreInstitucionOtros"),
    issuedAt: textAt(reader, "FechaEmisionEX"),
    rate: textAt(reader, "TarifaExonerada"),
    amount: amountAt(reader, "MontoExoneracion"),
  });
}

function readLineTax(reader: NodeReader, variant: VoucherVariant): LineTax {
  return {
    code: codeAt(reader, TAX_CODES, "Codigo"),
    codeOther: textAt(reader, "CodigoImpuestoOTRO"),
    ivaRate: codeAt(reader, IVA_RATES, "CodigoTarifaIVA"),
    rate: textAt(reader, "Tarifa"),
    factor: textAt(reader, "FactorCalculoIVA"),
    amount: amountAt(reader, "Monto"),
    exportAmount: variant.exportAmount
      ? amountAt(reader, "MontoExportacion")
      : undefined,
    exemption: readExemption(reader.at("Exoneracion")),
  };
}

function readDiscount(reader: NodeReader): Discount {
  return {
    amount: amountAt(reader, "MontoDescuento"),
    code: codeAt(reader, DISCOUNT_CODES, "CodigoDescuento"),
    codeOther: textAt(reader, "CodigoDescuentoOTRO"),
    nature: textAt(reader, "NaturalezaDescuento"),
  };
}

function readLine(reader: NodeReader, variant: VoucherVariant): Line {
  return {
    number: textAt(reader, "NumeroLinea"),
    tariffHeading: variant.tariffHeading
      ? textAt(reader, "PartidaArancelaria")
      : undefined,
    cabys: textAt(reader, "CodigoCABYS"),
    commercialCodes: reader.all("CodigoComercial").map((code) => ({
      type: codeAt(code, PRODUCT_CODE_TYPES, "Tipo"),
      code: textAt(code, "Codigo"),
    })),
    quantity: amountAt(reader, "Cantidad"),
    unit: textAt(reader, "UnidadMedida"),
    commercialUnit: textAt(reader, "UnidadMedidaComercial"),
    detail: textAt(reader, "Detalle"),
    unitPrice: amountAt(reader, "PrecioUnitario"),
    total: amountAt(reader, "MontoTotal"),
    discounts: reader.all("Descuento").map(readDiscount),
    subtotal: amountAt(reader, "SubTotal"),
    taxBase: amountAt(reader, "BaseImponible"),
    taxes: reader.all("Impuesto").map((tax) => readLineTax(tax, variant)),
    netTax: amountAt(reader, "ImpuestoNeto"),
    lineTotal: amountAt(reader, "MontoTotalLinea"),
  };
}

function readOtherCharge(reader: NodeReader): OtherCharge {
  return {
    type: codeAt(reader, OTHER_CHARGE_TYPES, "TipoDocumentoOC"),
    typeOther: textAt(reader, "TipoDocumentoOTROS"),
    thirdPartyIdentification: readIdentification(
      reader.at("IdentificacionTercero"),
    ),
    thirdPartyName: textAt(reader, "NombreTercero"),
    detail: textAt(reader, "Detalle"),
    percentage: textAt(reader, "PorcentajeOC"),
    amount: amountAt(reader, "MontoCargo"),
  };
}

function readPayment(reader: NodeReader): Payment {
  return {
    method: codeAt(reader, PAYMENT_METHODS, "TipoMedioPago"),
    methodOther: textAt(reader, "MedioPagoOtros"),
    amount: amountAt(reader, "TotalMedioPago"),
  };
}

function readTaxBreakdown(reader: NodeReader): TaxBreakdown {
  return {
    code: codeAt(reader, TAX_CODES, "Codigo"),
    ivaRate: codeAt(reader, IVA_RATES, "CodigoTarifaIVA"),
    amount: amountAt(reader, "TotalMontoImpuesto"),
  };
}

function readSummary(reader: NodeReader | undefined): Summary | undefined {
  if (!reader) return undefined;
  const amounts: Partial<Record<SummaryField, Amount>> = {};
  for (const field of SUMMARY_FIELDS) {
    const amount = amountAt(reader, field);
    if (amount) amounts[field] = amount;
  }
  const currency = reader.at("CodigoTipoMoneda");
  return {
    currency: currency
      ? compact({
          code: textAt(currency, "CodigoMoneda"),
          exchangeRate: amountAt(currency, "TipoCambio"),
        })
      : undefined,
    amounts,
    taxBreakdown: reader.all("TotalDesgloseImpuesto").map(readTaxBreakdown),
    payments: reader.all("MedioPago").map(readPayment),
  };
}

function readReference(reader: NodeReader): Reference {
  return {
    documentType: codeAt(reader, REFERENCE_DOCUMENT_TYPES, "TipoDocIR"),
    documentTypeOther: textAt(reader, "TipoDocRefOTRO"),
    number: textAt(reader, "Numero"),
    issuedAt: textAt(reader, "FechaEmisionIR"),
    code: codeAt(reader, REFERENCE_CODES, "Codigo"),
    codeOther: textAt(reader, "CodigoReferenciaOTRO"),
    reason: textAt(reader, "Razon"),
  };
}

function missingParts(
  type: VoucherType,
  document: VoucherDocument,
): RequiredPart[] {
  const present: Readonly<Record<RequiredPart, boolean>> = {
    issuedAt: document.issuedAt !== undefined,
    issuer: document.issuer !== undefined,
    receiver: document.receiver !== undefined,
    lines: document.lines.length > 0,
    summary: document.summary !== undefined,
    total: document.summary?.amounts.TotalComprobante !== undefined,
    currency: document.summary?.currency?.code !== undefined,
    references: document.references.length > 0,
  };
  return type.required.filter((part) => !present[part]);
}

function readingWarnings(
  type: VoucherType,
  document: VoucherDocument,
): Warning[] {
  const missing = missingParts(type, document);
  const warnings: Warning[] = [];
  const partial = missing.filter((part) => part !== "currency");
  if (partial.length > 0) {
    const labels = partial.map((part) => PART_LABELS[part]);
    warnings.push({
      code: "partial",
      missing: labels,
      message: `Lectura parcial: el XML no trae ${labels.join(", ")}. Lo demás se muestra tal como viene.`,
    });
  }
  if (missing.includes("currency")) {
    warnings.push({
      code: "currency-missing",
      message:
        "El XML no indica la moneda: los montos se muestran sin símbolo y no se asume colones.",
    });
  }
  return warnings;
}

export function extractVoucher(
  root: NodeReader,
  type: VoucherType,
): { document: VoucherDocument; warnings: Warning[] } {
  const variant = VARIANTS[type.kind];
  const document: VoucherDocument = {
    family: "voucher",
    kind: type.kind,
    type,
    key: textAt(root, "Clave"),
    consecutive: textAt(root, "NumeroConsecutivo"),
    issuedAt: textAt(root, "FechaEmision"),
    systemProvider: textAt(root, "ProveedorSistemas"),
    issuerActivity: textAt(root, "CodigoActividadEmisor"),
    receiverActivity: textAt(root, "CodigoActividadReceptor"),
    issuer: readParty(root.at("Emisor")),
    receiver: readParty(root.at("Receptor")),
    saleCondition: codeAt(root, SALE_CONDITIONS, "CondicionVenta"),
    saleConditionOther: textAt(root, "CondicionVentaOtros"),
    creditTerm: textAt(root, "PlazoCredito"),
    lines: root
      .all("DetalleServicio", "LineaDetalle")
      .map((line) => readLine(line, variant)),
    otherCharges: variant.otherCharges
      ? root.all("OtrosCargos").map(readOtherCharge)
      : [],
    summary: readSummary(root.at("ResumenFactura")),
    references: root.all("InformacionReferencia").map(readReference),
  };
  return {
    document,
    warnings: [
      ...checkVoucherIdentifiers(type, document.key, document.consecutive),
      ...readingWarnings(type, document),
    ],
  };
}
