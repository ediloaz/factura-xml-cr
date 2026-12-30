/**
 * The nine v4.4 roots this viewer reads. Every namespace was checked against the `targetNamespace`
 * of its official XSD and against note 2 of the official annex; the version is the `version`
 * attribute of those schemas.
 */
export const SCHEMA_VERSION = "4.4";
export const SCHEMA_NAMESPACE_BASE =
  "https://cdn.comprobanteselectronicos.go.cr/xml-schemas/v4.4/";

export type VoucherKind =
  | "FacturaElectronica"
  | "NotaDebitoElectronica"
  | "NotaCreditoElectronica"
  | "TiqueteElectronico"
  | "FacturaElectronicaCompra"
  | "FacturaElectronicaExportacion"
  | "ReciboElectronicoPago";

export type MessageKind = "MensajeReceptor" | "MensajeHacienda";

export type DocumentKind = VoucherKind | MessageKind;

/** Sections a voucher view can show, listed per type in the order of priority for that type. */
export type VoucherSection =
  | "adjustment"
  | "references"
  | "parties"
  | "sale"
  | "lines"
  | "otherCharges"
  | "summary"
  | "payments";

/** Parts whose absence makes the reading partial for a given type. */
export type RequiredPart =
  | "issuedAt"
  | "issuer"
  | "receiver"
  | "lines"
  | "summary"
  | "total"
  | "currency"
  | "references";

export interface VoucherType {
  readonly family: "voucher";
  readonly kind: VoucherKind;
  /** Two-digit document type code (note 3), also positions 9–10 of the consecutive number. */
  readonly code: string;
  readonly namespace: string;
  readonly name: string;
  readonly description: string;
  readonly amountLabel: string;
  readonly partyLabels: { readonly issuer: string; readonly receiver: string };
  readonly sections: readonly VoucherSection[];
  readonly required: readonly RequiredPart[];
}

export interface MessageType {
  readonly family: "message";
  readonly kind: MessageKind;
  readonly namespace: string;
  readonly name: string;
  readonly description: string;
}

export type DocumentType = VoucherType | MessageType;

const DEFAULT_PARTIES = { issuer: "Emisor", receiver: "Receptor" } as const;
const BASE_REQUIRED: readonly RequiredPart[] = [
  "issuedAt",
  "issuer",
  "summary",
  "total",
  "currency",
];

export const VOUCHER_TYPES: readonly VoucherType[] = [
  {
    family: "voucher",
    kind: "FacturaElectronica",
    code: "01",
    namespace: `${SCHEMA_NAMESPACE_BASE}facturaElectronica`,
    name: "Factura electrónica",
    description:
      "Detalla una venta de bienes o servicios y el importe total de la operación.",
    amountLabel: "Total de la factura",
    partyLabels: DEFAULT_PARTIES,
    sections: [
      "parties",
      "sale",
      "lines",
      "otherCharges",
      "summary",
      "payments",
      "references",
    ],
    required: [...BASE_REQUIRED, "receiver"],
  },
  {
    family: "voucher",
    kind: "NotaDebitoElectronica",
    code: "02",
    namespace: `${SCHEMA_NAMESPACE_BASE}notaDebitoElectronica`,
    name: "Nota de débito electrónica",
    description:
      "Registra un aumento en el importe de un comprobante anterior.",
    amountLabel: "Monto de la nota de débito",
    partyLabels: DEFAULT_PARTIES,
    sections: [
      "adjustment",
      "references",
      "parties",
      "sale",
      "lines",
      "otherCharges",
      "summary",
      "payments",
    ],
    required: [...BASE_REQUIRED, "references"],
  },
  {
    family: "voucher",
    kind: "NotaCreditoElectronica",
    code: "03",
    namespace: `${SCHEMA_NAMESPACE_BASE}notaCreditoElectronica`,
    name: "Nota de crédito electrónica",
    description:
      "Registra una disminución o anulación del importe de un comprobante anterior.",
    amountLabel: "Monto de la nota de crédito",
    partyLabels: DEFAULT_PARTIES,
    sections: [
      "adjustment",
      "references",
      "parties",
      "sale",
      "lines",
      "otherCharges",
      "summary",
      "payments",
    ],
    required: [...BASE_REQUIRED, "references"],
  },
  {
    family: "voucher",
    kind: "TiqueteElectronico",
    code: "04",
    namespace: `${SCHEMA_NAMESPACE_BASE}tiqueteElectronico`,
    name: "Tiquete electrónico",
    description: "Detalla una venta al consumidor final.",
    amountLabel: "Total del tiquete",
    partyLabels: DEFAULT_PARTIES,
    sections: [
      "parties",
      "sale",
      "lines",
      "otherCharges",
      "summary",
      "payments",
      "references",
    ],
    required: BASE_REQUIRED,
  },
  {
    family: "voucher",
    kind: "FacturaElectronicaCompra",
    code: "08",
    namespace: `${SCHEMA_NAMESPACE_BASE}facturaElectronicaCompra`,
    name: "Factura electrónica de compra",
    description:
      "Documenta una adquisición respaldada por un comprobante emitido por quien compra.",
    amountLabel: "Total de la compra",
    // In this schema the issuer node carries the seller and the receiver node the buyer who issues it.
    partyLabels: { issuer: "Proveedor", receiver: "Comprador" },
    sections: [
      "parties",
      "references",
      "sale",
      "lines",
      "otherCharges",
      "summary",
      "payments",
    ],
    required: [...BASE_REQUIRED, "receiver", "lines", "references"],
  },
  {
    family: "voucher",
    kind: "FacturaElectronicaExportacion",
    code: "09",
    namespace: `${SCHEMA_NAMESPACE_BASE}facturaElectronicaExportacion`,
    name: "Factura electrónica de exportación",
    description: "Detalla una exportación de bienes o servicios.",
    amountLabel: "Total de la exportación",
    partyLabels: DEFAULT_PARTIES,
    sections: [
      "parties",
      "sale",
      "lines",
      "otherCharges",
      "summary",
      "payments",
      "references",
    ],
    required: [...BASE_REQUIRED, "lines"],
  },
  {
    family: "voucher",
    kind: "ReciboElectronicoPago",
    code: "10",
    namespace: `${SCHEMA_NAMESPACE_BASE}reciboElectronicoPago`,
    name: "Recibo electrónico de pago",
    description:
      "Registra un pago o una cuota relacionada con un comprobante a crédito.",
    amountLabel: "Monto del pago",
    partyLabels: DEFAULT_PARTIES,
    sections: ["references", "parties", "sale", "lines", "summary", "payments"],
    required: [...BASE_REQUIRED, "receiver", "lines", "references"],
  },
];

export const MESSAGE_TYPES: readonly MessageType[] = [
  {
    family: "message",
    kind: "MensajeReceptor",
    namespace: `${SCHEMA_NAMESPACE_BASE}mensajeReceptor`,
    name: "Confirmación del receptor",
    description:
      "Respuesta de quien recibió un comprobante: lo acepta, lo acepta en parte o lo rechaza.",
  },
  {
    family: "message",
    kind: "MensajeHacienda",
    namespace: `${SCHEMA_NAMESPACE_BASE}mensajeHacienda`,
    name: "Respuesta de Hacienda",
    description:
      "Resultado que el Ministerio de Hacienda comunica sobre un comprobante que recibió.",
  },
];

export const DOCUMENT_TYPES: readonly DocumentType[] = [
  ...VOUCHER_TYPES,
  ...MESSAGE_TYPES,
];

export function voucherTypeByCode(code: string): VoucherType | undefined {
  return VOUCHER_TYPES.find((type) => type.code === code);
}
