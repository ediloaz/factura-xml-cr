import type { MessageType, VoucherKind, VoucherType } from "./catalog";
import type { CodedValue } from "./codes";

/**
 * A decimal exactly as written in the XML. `invalid` keeps the raw text of a value that is not a
 * decimal; an absent value is `undefined`, so zero, missing and invalid never look alike.
 */
export type Amount =
  | { readonly raw: string; readonly value: "ok" }
  | { readonly raw: string; readonly value: "invalid" };

export interface Identification {
  readonly type?: CodedValue;
  readonly number?: string;
}

export interface Location {
  readonly province?: string;
  readonly canton?: string;
  readonly district?: string;
  readonly neighborhood?: string;
  readonly details?: string;
}

export interface Phone {
  readonly countryCode?: string;
  readonly number?: string;
}

export interface Party {
  readonly name?: string;
  readonly commercialName?: string;
  readonly identification?: Identification;
  readonly location?: Location;
  readonly foreignAddress?: string;
  readonly phone?: Phone;
  readonly emails: readonly string[];
}

export interface CommercialCode {
  readonly type?: CodedValue;
  readonly code?: string;
}

export interface Discount {
  readonly amount?: Amount;
  readonly code?: CodedValue;
  readonly codeOther?: string;
  readonly nature?: string;
}

export interface Exemption {
  readonly documentType?: CodedValue;
  readonly documentTypeOther?: string;
  readonly number?: string;
  readonly article?: string;
  readonly clause?: string;
  readonly institution?: CodedValue;
  readonly institutionOther?: string;
  readonly issuedAt?: string;
  readonly rate?: string;
  readonly amount?: Amount;
}

export interface LineTax {
  readonly code?: CodedValue;
  readonly codeOther?: string;
  readonly ivaRate?: CodedValue;
  readonly rate?: string;
  readonly factor?: string;
  readonly amount?: Amount;
  /** Export amount of a special tax: only in export invoices and in credit and debit notes. */
  readonly exportAmount?: Amount;
  readonly exemption?: Exemption;
}

export interface Line {
  readonly number?: string;
  /** Tariff heading: only in export invoices and in credit and debit notes. */
  readonly tariffHeading?: string;
  readonly cabys?: string;
  readonly commercialCodes: readonly CommercialCode[];
  readonly quantity?: Amount;
  readonly unit?: string;
  readonly commercialUnit?: string;
  readonly detail?: string;
  readonly unitPrice?: Amount;
  readonly total?: Amount;
  readonly discounts: readonly Discount[];
  readonly subtotal?: Amount;
  readonly taxBase?: Amount;
  readonly taxes: readonly LineTax[];
  readonly netTax?: Amount;
  readonly lineTotal?: Amount;
}

export interface OtherCharge {
  readonly type?: CodedValue;
  readonly typeOther?: string;
  readonly thirdPartyIdentification?: Identification;
  readonly thirdPartyName?: string;
  readonly detail?: string;
  readonly percentage?: string;
  readonly amount?: Amount;
}

export interface Payment {
  readonly method?: CodedValue;
  readonly methodOther?: string;
  readonly amount?: Amount;
}

export interface TaxBreakdown {
  readonly code?: CodedValue;
  readonly ivaRate?: CodedValue;
  readonly amount?: Amount;
}

/** Totals of `ResumenFactura`, in schema order. */
export const SUMMARY_FIELDS = [
  "TotalServGravados",
  "TotalServExentos",
  "TotalServExonerado",
  "TotalServNoSujeto",
  "TotalMercanciasGravadas",
  "TotalMercanciasExentas",
  "TotalMercExonerada",
  "TotalMercNoSujeta",
  "TotalGravado",
  "TotalExento",
  "TotalExonerado",
  "TotalNoSujeto",
  "TotalVenta",
  "TotalDescuentos",
  "TotalVentaNeta",
  "TotalImpuesto",
  "TotalImpAsumEmisorFabrica",
  "TotalIVADevuelto",
  "TotalOtrosCargos",
  "TotalComprobante",
] as const;

export type SummaryField = (typeof SUMMARY_FIELDS)[number];

export const SUMMARY_FIELD_LABELS: Readonly<Record<SummaryField, string>> = {
  TotalServGravados: "Servicios gravados",
  TotalServExentos: "Servicios exentos",
  TotalServExonerado: "Servicios exonerados",
  TotalServNoSujeto: "Servicios no sujetos",
  TotalMercanciasGravadas: "Mercancías gravadas",
  TotalMercanciasExentas: "Mercancías exentas",
  TotalMercExonerada: "Mercancías exoneradas",
  TotalMercNoSujeta: "Mercancías no sujetas",
  TotalGravado: "Total gravado",
  TotalExento: "Total exento",
  TotalExonerado: "Total exonerado",
  TotalNoSujeto: "Total no sujeto",
  TotalVenta: "Total de la venta",
  TotalDescuentos: "Descuentos",
  TotalVentaNeta: "Venta neta",
  TotalImpuesto: "Impuestos",
  TotalImpAsumEmisorFabrica: "Impuesto asumido por el emisor o la fábrica",
  TotalIVADevuelto: "IVA devuelto",
  TotalOtrosCargos: "Otros cargos",
  TotalComprobante: "Total del comprobante",
};

export interface Currency {
  readonly code?: string;
  readonly exchangeRate?: Amount;
}

export interface Summary {
  readonly currency?: Currency;
  readonly amounts: Readonly<Partial<Record<SummaryField, Amount>>>;
  readonly taxBreakdown: readonly TaxBreakdown[];
  readonly payments: readonly Payment[];
}

export interface Reference {
  readonly documentType?: CodedValue;
  readonly documentTypeOther?: string;
  readonly number?: string;
  readonly issuedAt?: string;
  readonly code?: CodedValue;
  readonly codeOther?: string;
  readonly reason?: string;
}

interface VoucherBase {
  readonly family: "voucher";
  readonly type: VoucherType;
  readonly key?: string;
  readonly consecutive?: string;
  /** ISO 8601 with the offset written in the XML, never converted. */
  readonly issuedAt?: string;
  readonly systemProvider?: string;
  readonly issuerActivity?: string;
  readonly receiverActivity?: string;
  readonly issuer?: Party;
  readonly receiver?: Party;
  readonly saleCondition?: CodedValue;
  readonly saleConditionOther?: string;
  readonly creditTerm?: string;
  readonly lines: readonly Line[];
  readonly otherCharges: readonly OtherCharge[];
  readonly summary?: Summary;
  /** Every `InformacionReferencia`, in document order. */
  readonly references: readonly Reference[];
}

/** One of the seven vouchers, discriminated by `kind` (its root element). */
export type VoucherDocument = {
  [K in VoucherKind]: VoucherBase & { readonly kind: K };
}[VoucherKind];

export interface ReceiverMessage {
  readonly family: "message";
  readonly kind: "MensajeReceptor";
  readonly type: MessageType;
  /** Key of the voucher being answered: it identifies that voucher, not the result. */
  readonly key?: string;
  readonly issuerId?: string;
  readonly receiverId?: string;
  readonly issuedAt?: string;
  readonly result?: CodedValue;
  readonly detail?: string;
  readonly taxTotal?: Amount;
  readonly activityCode?: string;
  readonly taxCondition?: CodedValue;
  readonly creditableTax?: Amount;
  readonly deductibleExpense?: Amount;
  readonly invoiceTotal?: Amount;
  /** The confirmation's own number (`NumeroConsecutivoReceptor`). */
  readonly consecutive?: string;
}

export interface MessageParty {
  readonly name?: string;
  readonly identification?: Identification;
}

export interface HaciendaMessage {
  readonly family: "message";
  readonly kind: "MensajeHacienda";
  readonly type: MessageType;
  readonly key?: string;
  readonly issuer?: MessageParty;
  readonly receiver?: MessageParty;
  /** The state as the XML states it (`Mensaje`); shown as such, never as a receiver's decision. */
  readonly state?: CodedValue;
  readonly stateText?: string;
  readonly detail?: string;
  readonly taxTotal?: Amount;
  readonly invoiceTotal?: Amount;
}

export type ParsedDocument =
  VoucherDocument | ReceiverMessage | HaciendaMessage;
