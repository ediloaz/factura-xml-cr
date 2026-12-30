import { Info } from "lucide-react";
import type { Amount, HaciendaMessage, ReceiverMessage } from "@/domain";
import { formatIdentification } from "@/format";
import type { ReactNode } from "react";
import { AmountRow, Fact, Facts, Money, NOT_IN_XML, Section } from "./parts";
import { codeText } from "./values";
import { PartyBlock } from "./party-block";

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
    <dl className="doc-amount border-b border-line py-5">
      <dt className="text-sm font-medium text-ink-muted">{label}</dt>
      <dd className="mt-0.5 text-[1.625rem] leading-tight font-semibold tracking-tight @lg:text-[2rem]">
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
    <Section
      title="Montos informados"
      className="doc-summary @xl:ml-auto @xl:max-w-[26rem]"
      aside={
        <p className="text-sm text-ink-muted">Sin moneda indicada en el XML</p>
      }
    >
      <dl className="border-t border-line-strong/70 pt-1.5">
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
    <p className="mt-8 flex items-start gap-2 text-sm text-ink-muted">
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
        <Facts className="@2xl:grid-cols-4">
          <Fact label="Motivo o detalle" wide>
            {document.detail && (
              <span className="whitespace-pre-line">{document.detail}</span>
            )}
          </Fact>
          <Fact label="Identificación del emisor del comprobante">
            {document.issuerId && (
              <span className="tabular-nums">
                {formatIdentification(document.issuerId)}
              </span>
            )}
          </Fact>
          <Fact label="Identificación de quien confirma">
            {document.receiverId && (
              <span className="tabular-nums">
                {formatIdentification(document.receiverId)}
              </span>
            )}
          </Fact>
          <Fact label="Actividad económica">
            {document.activityCode && (
              <span className="tabular-nums">{document.activityCode}</span>
            )}
          </Fact>
          <Fact label="Condición del impuesto">
            {codeText(document.taxCondition)}
          </Fact>
        </Facts>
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
        <Section title="Emisor y receptor del comprobante" hideTitle>
          <div className="grid gap-x-10 gap-y-6 @xl:grid-cols-2">
            {issuer && <PartyBlock title="Emisor" party={issuer} />}
            {receiver && <PartyBlock title="Receptor" party={receiver} />}
          </div>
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
