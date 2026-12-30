import type { VoucherDocument, VoucherSection } from "@/domain";
import { SUMMARY_FIELD_LABELS, SUMMARY_FIELDS } from "@/domain";
import { formatDecimal, formatIdentification } from "@/format";
import { Fragment, type ReactNode } from "react";
import { LinesSection } from "./lines-section";
import { PartyBlock } from "./party-block";
import {
  AmountRow,
  CONSECUTIVE_GROUPS,
  DateTime,
  Digits,
  Fact,
  Facts,
  KEY_GROUPS,
  Money,
  NOT_IN_XML,
  Section,
} from "./parts";
import {
  codeText,
  identificationText,
  keepPercent,
  percentText,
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
      <ul className="space-y-1.5">
        {reasons.map((reference, index) => (
          <li key={index}>
            {reference.code && (
              <span className="font-semibold">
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

// A reference number is a key (50 digits) or a consecutive (20); anything else is kept as written.
function referenceGroups(number: string): readonly number[] | undefined {
  if (number.length === 50) return KEY_GROUPS;
  if (number.length === 20) return CONSECUTIVE_GROUPS;
  return undefined;
}

const WIDE_ON_NARROW = "col-span-full @2xl:col-span-1";

function ReferencesSection({ document }: SectionProps) {
  const { references } = document;
  if (references.length === 0) return null;
  return (
    <Section
      title="Documentos de referencia"
      aside={
        references.length > 1 && (
          <p className="text-sm text-ink-muted">
            {references.length} referencias
          </p>
        )
      }
    >
      <ol className="divide-y divide-line border-y border-line">
        {references.map((reference, index) => (
          <li key={index} className="py-4">
            <Facts className="@2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.5fr)]">
              <Fact label="Tipo de documento">
                {codeText(reference.documentType, reference.documentTypeOther)}
              </Fact>
              <Fact label="Fecha de emisión">
                {reference.issuedAt && <DateTime value={reference.issuedAt} />}
              </Fact>
              <Fact label="Número" className={WIDE_ON_NARROW}>
                {reference.number && (
                  <Digits groups={referenceGroups(reference.number)}>
                    {reference.number}
                  </Digits>
                )}
              </Fact>
              <Fact label="Código de referencia" className={WIDE_ON_NARROW}>
                {codeText(reference.code, reference.codeOther)}
              </Fact>
              <Fact label="Razón" className="col-span-full @2xl:col-span-2">
                {reference.reason}
              </Fact>
            </Facts>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function PartiesSection({ document }: SectionProps) {
  const { issuer, receiver, type } = document;
  if (!issuer && !receiver) return null;
  const { issuer: issuerLabel, receiver: receiverLabel } = type.partyLabels;
  return (
    <Section
      title={`${issuerLabel} y ${receiverLabel.toLowerCase()}`}
      hideTitle
    >
      <div className="grid gap-x-10 gap-y-6 @xl:grid-cols-2">
        {issuer && <PartyBlock title={issuerLabel} party={issuer} />}
        {receiver && <PartyBlock title={receiverLabel} party={receiver} />}
      </div>
    </Section>
  );
}

/**
 * The terms of the operation in one strip: sale condition, credit term, means of payment, currency
 * and exchange rate, economic activities and the invoicing system provider.
 */
function OperationSection({ document }: SectionProps) {
  const { summary, type } = document;
  const payments = summary?.payments ?? [];
  const currency = summary?.currency;
  const facts = [
    codeText(document.saleCondition, document.saleConditionOther),
    document.creditTerm,
    payments.length > 0,
    summary,
    document.issuerActivity,
    document.receiverActivity,
    document.systemProvider,
  ];
  if (!facts.some(Boolean)) return null;
  return (
    <Section title="Datos de la operación" hideTitle>
      <Facts className="border-y border-line py-4 @xl:grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))]">
        <Fact label="Condición de venta">
          {codeText(document.saleCondition, document.saleConditionOther)}
        </Fact>
        <Fact label="Plazo del crédito">{document.creditTerm}</Fact>
        <Fact label={payments.length > 1 ? "Medios de pago" : "Medio de pago"}>
          {payments.length > 0 && (
            <ul className="space-y-0.5">
              {payments.map((payment, index) => (
                <li key={index}>
                  {codeText(payment.method, payment.methodOther) ??
                    "Sin medio indicado"}
                  <span className="block text-sm text-ink-muted">
                    {payment.amount ? (
                      <Money
                        amount={payment.amount}
                        currency={currency?.code}
                      />
                    ) : (
                      "Sin monto"
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Fact>
        <Fact label="Moneda">
          {summary && (
            <>
              {currency?.code ?? "No indicada en el XML"}
              {currency?.exchangeRate && (
                <span className="block text-sm text-ink-muted">
                  Tipo de cambio{" "}
                  <span className="tabular-nums">
                    {formatDecimal(currency.exchangeRate)}
                  </span>
                </span>
              )}
            </>
          )}
        </Fact>
        <Fact
          label={`Actividad económica del ${type.partyLabels.issuer.toLowerCase()}`}
        >
          {document.issuerActivity && (
            <span className="tabular-nums">{document.issuerActivity}</span>
          )}
        </Fact>
        <Fact
          label={`Actividad económica del ${type.partyLabels.receiver.toLowerCase()}`}
        >
          {document.receiverActivity && (
            <span className="tabular-nums">{document.receiverActivity}</span>
          )}
        </Fact>
        <Fact label="Proveedor del sistema de facturación">
          {document.systemProvider && (
            <span className="tabular-nums">
              {formatIdentification(document.systemProvider)}
            </span>
          )}
        </Fact>
      </Facts>
    </Section>
  );
}

function OtherChargesSection({ document }: SectionProps) {
  const { otherCharges } = document;
  if (otherCharges.length === 0) return null;
  const currency = currencyOf(document);
  return (
    <Section title="Otros cargos">
      <ul className="divide-y divide-line border-y border-line">
        {otherCharges.map((charge, index) => {
          const notes = [
            charge.percentage && `Porcentaje ${percentText(charge.percentage)}`,
            charge.thirdPartyName && `Tercero: ${charge.thirdPartyName}`,
            charge.thirdPartyIdentification &&
              `Identificación del tercero: ${identificationText(charge.thirdPartyIdentification) ?? ""}`,
          ].filter(Boolean);
          return (
            <li
              key={index}
              className="flex items-start justify-between gap-6 py-3"
            >
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <p className="font-medium">
                  {codeText(charge.type, charge.typeOther) ?? "Cargo"}
                </p>
                {charge.detail && <p className="text-sm">{charge.detail}</p>}
                {notes.length > 0 && (
                  <p className="text-sm text-ink-muted">{notes.join(" · ")}</p>
                )}
              </div>
              <p className="shrink-0 text-right tabular-nums">
                {charge.amount ? (
                  <Money amount={charge.amount} currency={currency} />
                ) : (
                  <span className="text-ink-muted">Sin monto</span>
                )}
              </p>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

// In schema order, the classification of the sale comes first and then the flow from the sale to
// the total, which is how a printed voucher sums up.
const FLOW_START = SUMMARY_FIELDS.indexOf("TotalVenta");
const CLASSIFICATION = SUMMARY_FIELDS.slice(0, FLOW_START);
const FLOW = SUMMARY_FIELDS.slice(FLOW_START).filter(
  (field) => field !== "TotalComprobante",
);

function SummarySection({ document }: SectionProps) {
  const { summary, type } = document;
  if (!summary) return null;
  const currency = summary.currency?.code;
  const total = summary.amounts.TotalComprobante;
  const classification = CLASSIFICATION.filter(
    (field) => summary.amounts[field],
  );
  return (
    <Section title="Resumen de montos" hideTitle>
      <div className="doc-summary @xl:ml-auto @xl:max-w-[26rem]">
        {classification.length > 0 && (
          <dl className="mb-2 border-b border-line pb-2">
            {classification.map((field) => {
              const amount = summary.amounts[field];
              return (
                amount && (
                  <AmountRow
                    key={field}
                    label={SUMMARY_FIELD_LABELS[field]}
                    tone="muted"
                  >
                    <Money amount={amount} currency={currency} />
                  </AmountRow>
                )
              );
            })}
          </dl>
        )}
        <dl>
          {FLOW.map((field) => {
            const amount = summary.amounts[field];
            return (
              <Fragment key={field}>
                {amount && (
                  <AmountRow label={SUMMARY_FIELD_LABELS[field]}>
                    <Money amount={amount} currency={currency} />
                  </AmountRow>
                )}
                {field === "TotalImpuesto" &&
                  summary.taxBreakdown.map((tax, index) => (
                    <AmountRow
                      key={index}
                      tone="nested"
                      label={
                        [
                          tax.code?.label,
                          tax.ivaRate && keepPercent(tax.ivaRate.label),
                        ]
                          .filter(Boolean)
                          .join(", ") || "Impuesto"
                      }
                    >
                      {tax.amount ? (
                        <Money amount={tax.amount} currency={currency} />
                      ) : (
                        NOT_IN_XML
                      )}
                    </AmountRow>
                  ))}
              </Fragment>
            );
          })}
          <AmountRow label={type.amountLabel} tone="total">
            {total ? <Money amount={total} currency={currency} /> : NOT_IN_XML}
          </AmountRow>
        </dl>
      </div>
    </Section>
  );
}

const SECTIONS: Readonly<
  Record<VoucherSection, ((props: SectionProps) => ReactNode) | undefined>
> = {
  adjustment: AdjustmentSection,
  references: ReferencesSection,
  parties: PartiesSection,
  sale: OperationSection,
  lines: LinesSection,
  otherCharges: OtherChargesSection,
  summary: SummarySection,
  // The means of payment are part of the operation strip.
  payments: undefined,
};

/** The highlighted amount, with the label of the type ("Monto de la nota de crédito"). */
function AmountHighlight({ document }: SectionProps) {
  const total = document.summary?.amounts.TotalComprobante;
  const currency = currencyOf(document);
  return (
    <dl className="doc-amount border-b border-line py-5">
      <dt className="text-sm font-medium text-ink-muted">
        {document.type.amountLabel}
      </dt>
      <dd className="mt-0.5 text-[2rem] leading-tight font-semibold tracking-tight @lg:text-[2.5rem]">
        {total ? (
          <Money amount={total} currency={currency} />
        ) : (
          <span className="text-xl">{NOT_IN_XML}</span>
        )}
        <span className="ml-2.5 text-sm font-medium tracking-normal text-ink-muted">
          {currency ?? "Moneda no indicada en el XML"}
        </span>
      </dd>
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
        return SectionView && <SectionView key={section} document={document} />;
      })}
    </>
  );
}
