import type { Party, VoucherDocument, VoucherSection } from "@/domain";
import { SUMMARY_FIELDS, SUMMARY_FIELD_LABELS } from "@/domain";
import { formatDateTime, formatDecimal, formatIdentification } from "@/format";
import type { ReactNode } from "react";
import { LinesSection } from "./lines-section";
import { AmountRow, Digits, Field, Fields, Money, Section } from "./parts";
import {
  codeText,
  identificationText,
  locationText,
  percentText,
  phoneText,
} from "./values";

interface SectionProps {
  readonly document: VoucherDocument;
}

function currencyOf(document: VoucherDocument): string | undefined {
  return document.summary?.currency?.code;
}

function AdjustmentSection({ document }: SectionProps) {
  const reasons = document.references.filter(
    (reference) => reference.code || reference.reason,
  );
  if (reasons.length === 0) return null;
  return (
    <Section title="Motivo del ajuste">
      <ul className="space-y-2">
        {reasons.map((reference, index) => (
          <li key={index}>
            {reference.code && (
              <span className="font-medium">
                {codeText(reference.code, reference.codeOther)}
              </span>
            )}
            {reference.code && reference.reason && ". "}
            {reference.reason}
          </li>
        ))}
      </ul>
    </Section>
  );
}

function ReferencesSection({ document }: SectionProps) {
  const { references } = document;
  if (references.length === 0) return null;
  return (
    <Section title="Documentos de referencia">
      <ol className="space-y-4">
        {references.map((reference, index) => (
          <li key={index} className="rounded-md border border-line p-4">
            <p className="mb-3 text-sm font-medium text-ink-muted">
              Referencia {index + 1} de {references.length}
            </p>
            <Fields>
              <Field label="Tipo de documento">
                {codeText(reference.documentType, reference.documentTypeOther)}
              </Field>
              <Field label="Fecha de emisión">
                {reference.issuedAt && formatDateTime(reference.issuedAt)}
              </Field>
              <Field label="Número" wide>
                {reference.number && <Digits>{reference.number}</Digits>}
              </Field>
              <Field label="Código de referencia">
                {codeText(reference.code, reference.codeOther)}
              </Field>
              <Field label="Razón">{reference.reason}</Field>
            </Fields>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function PartyCard({
  title,
  party,
  activity,
}: {
  title: string;
  party: Party;
  activity?: string;
}) {
  return (
    <div>
      <h4 className="mb-2 font-semibold text-accent">{title}</h4>
      <dl className="space-y-3">
        <Field label="Nombre">{party.name}</Field>
        <Field label="Nombre comercial">{party.commercialName}</Field>
        <Field label="Identificación">
          {identificationText(party.identification)}
        </Field>
        <Field label="Actividad económica">{activity}</Field>
        <Field label="Dirección">{locationText(party.location)}</Field>
        <Field label="Dirección en el extranjero">{party.foreignAddress}</Field>
        <Field label="Teléfono">{phoneText(party.phone)}</Field>
        <Field label={party.emails.length > 1 ? "Correos" : "Correo"}>
          {party.emails.length > 0 && party.emails.join(", ")}
        </Field>
      </dl>
    </div>
  );
}

function PartiesSection({ document }: SectionProps) {
  const { issuer, receiver, type } = document;
  if (!issuer && !receiver) return null;
  const { issuer: issuerLabel, receiver: receiverLabel } = type.partyLabels;
  return (
    <Section title={`${issuerLabel} y ${receiverLabel.toLowerCase()}`}>
      <div className="grid gap-6 md:grid-cols-2">
        {issuer && (
          <PartyCard
            title={issuerLabel}
            party={issuer}
            activity={document.issuerActivity}
          />
        )}
        {receiver && (
          <PartyCard
            title={receiverLabel}
            party={receiver}
            activity={document.receiverActivity}
          />
        )}
      </div>
    </Section>
  );
}

function SaleSection({ document }: SectionProps) {
  const condition = codeText(
    document.saleCondition,
    document.saleConditionOther,
  );
  if (!condition && !document.creditTerm && !document.systemProvider) {
    return null;
  }
  return (
    <Section title="Condiciones de la venta">
      <Fields>
        <Field label="Condición de venta">{condition}</Field>
        <Field label="Plazo del crédito">{document.creditTerm}</Field>
        <Field label="Proveedor del sistema de facturación">
          {document.systemProvider &&
            formatIdentification(document.systemProvider)}
        </Field>
      </Fields>
    </Section>
  );
}

function OtherChargesSection({ document }: SectionProps) {
  const { otherCharges } = document;
  if (otherCharges.length === 0) return null;
  const currency = currencyOf(document);
  return (
    <Section title="Otros cargos">
      <ul className="space-y-4">
        {otherCharges.map((charge, index) => (
          <li key={index} className="rounded-md border border-line p-4">
            <Fields>
              <Field label="Tipo">
                {codeText(charge.type, charge.typeOther)}
              </Field>
              <Field label="Monto">
                {charge.amount && (
                  <Money amount={charge.amount} currency={currency} />
                )}
              </Field>
              <Field label="Detalle">{charge.detail}</Field>
              <Field label="Porcentaje">
                {charge.percentage && percentText(charge.percentage)}
              </Field>
              <Field label="Tercero">{charge.thirdPartyName}</Field>
              <Field label="Identificación del tercero">
                {identificationText(charge.thirdPartyIdentification)}
              </Field>
            </Fields>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function SummarySection({ document }: SectionProps) {
  const { summary, type } = document;
  if (!summary) return null;
  const currency = summary.currency?.code;
  const total = summary.amounts.TotalComprobante;
  return (
    <Section title="Resumen de montos">
      <dl className="divide-y divide-line md:ml-auto md:max-w-lg">
        <AmountRow label="Moneda">{currency ?? "No indicada"}</AmountRow>
        {summary.currency?.exchangeRate && (
          <AmountRow label="Tipo de cambio">
            {formatDecimal(summary.currency.exchangeRate)}
          </AmountRow>
        )}
        {SUMMARY_FIELDS.map((field) => {
          const amount = summary.amounts[field];
          if (!amount || field === "TotalComprobante") return null;
          return (
            <AmountRow key={field} label={SUMMARY_FIELD_LABELS[field]}>
              <Money amount={amount} currency={currency} />
            </AmountRow>
          );
        })}
        {summary.taxBreakdown.map((tax, index) => (
          <AmountRow
            key={`tax-${index}`}
            label={`Desglose: ${[tax.code?.label, tax.ivaRate?.label].filter(Boolean).join(", ") || "impuesto"}`}
          >
            {tax.amount && <Money amount={tax.amount} currency={currency} />}
          </AmountRow>
        ))}
        {total && (
          <AmountRow label={type.amountLabel} strong>
            <Money amount={total} currency={currency} />
          </AmountRow>
        )}
      </dl>
    </Section>
  );
}

function PaymentsSection({ document }: SectionProps) {
  const payments = document.summary?.payments ?? [];
  if (payments.length === 0) return null;
  const currency = currencyOf(document);
  return (
    <Section title="Medios de pago">
      <dl className="divide-y divide-line md:ml-auto md:max-w-lg">
        {payments.map((payment, index) => (
          <AmountRow
            key={index}
            label={
              codeText(payment.method, payment.methodOther) ?? "Medio de pago"
            }
          >
            {payment.amount ? (
              <Money amount={payment.amount} currency={currency} />
            ) : (
              "Sin monto"
            )}
          </AmountRow>
        ))}
      </dl>
    </Section>
  );
}

const SECTIONS: Readonly<
  Record<VoucherSection, (props: SectionProps) => ReactNode>
> = {
  adjustment: AdjustmentSection,
  references: ReferencesSection,
  parties: PartiesSection,
  sale: SaleSection,
  lines: LinesSection,
  otherCharges: OtherChargesSection,
  summary: SummarySection,
  payments: PaymentsSection,
};

/** The highlighted amount, with the label of the type ("Monto de la nota de crédito"). */
function AmountHighlight({ document }: SectionProps) {
  const total = document.summary?.amounts.TotalComprobante;
  const currency = currencyOf(document);
  return (
    <dl className="doc-amount mt-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-2 rounded-md bg-sunken px-4 py-4 sm:px-5">
      <div>
        <dt className="text-sm font-medium text-ink-muted">
          {document.type.amountLabel}
        </dt>
        <dd className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
          {total ? (
            <Money amount={total} currency={currency} />
          ) : (
            <span className="text-xl">No consta en el XML</span>
          )}
        </dd>
      </div>
      <div className="text-sm text-ink-muted">
        <dt className="sr-only">Moneda</dt>
        <dd>
          {currency ? `Moneda: ${currency}` : "Moneda no indicada en el XML"}
        </dd>
      </div>
    </dl>
  );
}

/** A voucher: the highlighted amount, then the sections its type lists, in its order. */
export function VoucherView({ document }: SectionProps) {
  return (
    <>
      <AmountHighlight document={document} />
      {document.type.sections.map((section) => {
        const SectionView = SECTIONS[section];
        return <SectionView key={section} document={document} />;
      })}
    </>
  );
}
