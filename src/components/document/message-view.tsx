import { Info } from "lucide-react";
import type { Amount, HaciendaMessage, ReceiverMessage } from "@/domain";
import { formatIdentification } from "@/format";
import type { ReactNode } from "react";
import { AmountRow, Field, Fields, Money, NOT_IN_XML, Section } from "./parts";
import { codeText, identificationText } from "./values";

function ResultHighlight({
  label,
  children,
  code,
}: {
  label: string;
  children: ReactNode;
  code?: string;
}) {
  return (
    <dl className="doc-amount mt-6 rounded-md bg-sunken px-4 py-4 sm:px-5">
      <dt className="text-sm font-medium text-ink-muted">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
        {children}
      </dd>
      {code && (
        <dd className="mt-1 text-sm text-ink-muted">
          Código <span className="font-mono">{code}</span> en el XML
        </dd>
      )}
    </dl>
  );
}

// Message amounts carry no currency in their schemas, so none is assumed.
function ReportedAmounts({
  rows,
}: {
  rows: ReadonlyArray<readonly [string, Amount | undefined]>;
}) {
  const present = rows.filter(([, amount]) => amount !== undefined);
  if (present.length === 0) return null;
  return (
    <Section title="Montos informados">
      <dl className="divide-y divide-line">
        {present.map(
          ([label, amount]) =>
            amount && (
              <AmountRow key={label} label={label}>
                <Money amount={amount} />
              </AmountRow>
            ),
        )}
      </dl>
    </Section>
  );
}

function ArticlesHint() {
  return (
    <p className="mt-7 flex items-start gap-2 rounded-md border border-line p-4 text-sm">
      <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent" />
      <span>
        Este mensaje no trae los productos ni los servicios. Para verlos, abrí
        el XML del comprobante original.
      </span>
    </p>
  );
}

function ReceiverMessageView({ document }: { document: ReceiverMessage }) {
  return (
    <>
      <ResultHighlight
        label="Resultado de la confirmación"
        code={document.result?.code}
      >
        {document.result?.label ?? NOT_IN_XML}
      </ResultHighlight>
      <Section title="Detalle de la confirmación">
        <Fields>
          <Field label="Motivo o detalle" wide>
            {document.detail && (
              <span className="whitespace-pre-line">{document.detail}</span>
            )}
          </Field>
          <Field label="Identificación del emisor del comprobante">
            {document.issuerId && formatIdentification(document.issuerId)}
          </Field>
          <Field label="Identificación de quien confirma">
            {document.receiverId && formatIdentification(document.receiverId)}
          </Field>
          <Field label="Actividad económica">{document.activityCode}</Field>
          <Field label="Condición del impuesto">
            {codeText(document.taxCondition)}
          </Field>
        </Fields>
      </Section>
      <ReportedAmounts
        rows={[
          ["Total de la factura", document.invoiceTotal],
          ["Impuesto total", document.taxTotal],
          ["Impuesto por acreditar", document.creditableTax],
          ["Gasto aplicable", document.deductibleExpense],
        ]}
      />
      <ArticlesHint />
    </>
  );
}

function HaciendaMessageView({ document }: { document: HaciendaMessage }) {
  const { issuer, receiver } = document;
  return (
    <>
      <ResultHighlight
        label="Estado indicado en el XML"
        code={document.state?.code}
      >
        {document.state?.label ?? document.stateText ?? NOT_IN_XML}
        {document.state && document.stateText && (
          <span className="ml-2 text-base font-normal text-ink-muted">
            («{document.stateText}»)
          </span>
        )}
      </ResultHighlight>
      {document.detail && (
        <Section title="Detalle del mensaje">
          <p className="[overflow-wrap:anywhere] whitespace-pre-line">
            {document.detail}
          </p>
        </Section>
      )}
      {(issuer || receiver) && (
        <Section title="Emisor y receptor del comprobante">
          <Fields>
            <Field label="Emisor">{issuer?.name}</Field>
            <Field label="Identificación del emisor">
              {identificationText(issuer?.identification)}
            </Field>
            <Field label="Receptor">{receiver?.name}</Field>
            <Field label="Identificación del receptor">
              {identificationText(receiver?.identification)}
            </Field>
          </Fields>
        </Section>
      )}
      <ReportedAmounts
        rows={[
          ["Total de la factura", document.invoiceTotal],
          ["Impuesto total", document.taxTotal],
        ]}
      />
      <ArticlesHint />
    </>
  );
}

/** The compact view of the two messages: no product table, never presented as a voucher. */
export function MessageView({
  document,
}: {
  document: ReceiverMessage | HaciendaMessage;
}) {
  return document.kind === "MensajeReceptor" ? (
    <ReceiverMessageView document={document} />
  ) : (
    <HaciendaMessageView document={document} />
  );
}
