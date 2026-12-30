import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import type { Amount, Line, VoucherDocument } from "@/domain";
import { formatDecimal, formatQuantity } from "@/format";
import { Digits, Section } from "./parts";
import { codeText, keepPercent, percentText } from "./values";

// Line amounts go without a symbol: the caption states the currency once for the whole table.
function Decimal({ amount }: { amount?: Amount }) {
  if (!amount) return <span className="text-ink-muted">—</span>;
  return (
    <span className="tabular-nums">
      {formatDecimal(amount)}
      {amount.value === "invalid" && (
        <span className="block text-xs text-warn-ink">no es un número</span>
      )}
    </span>
  );
}

function quantityText(line: Line): string | undefined {
  if (!line.quantity) return line.unit;
  const unit = line.commercialUnit ?? line.unit;
  return unit
    ? `${formatQuantity(line.quantity)} ${unit}`
    : formatQuantity(line.quantity);
}

function LineCodes({ line }: { line: Line }) {
  const codes: { readonly label: string; readonly value: string }[] = [];
  if (line.cabys) codes.push({ label: "CABYS", value: line.cabys });
  if (line.tariffHeading) {
    codes.push({ label: "Partida arancelaria", value: line.tariffHeading });
  }
  for (const code of line.commercialCodes) {
    if (code.code) {
      codes.push({
        label:
          code.type?.known && code.type.code !== "99"
            ? code.type.label
            : "Código comercial",
        value: code.code,
      });
    }
  }
  if (codes.length === 0) return null;
  return (
    <ul className="mt-1 space-y-0.5 text-xs text-ink-muted">
      {codes.map((code) => (
        <li key={`${code.label}-${code.value}`}>
          {code.label}: <Digits>{code.value}</Digits>
        </li>
      ))}
    </ul>
  );
}

function LineDiscounts({ line }: { line: Line }) {
  if (line.discounts.length === 0) {
    return <span className="text-ink-muted">—</span>;
  }
  return (
    <ul className="space-y-1">
      {line.discounts.map((discount, index) => (
        <li key={index}>
          <Decimal amount={discount.amount} />
          {discount.code && (
            <span className="block text-xs text-ink-muted">
              {codeText(discount.code, discount.codeOther)}
            </span>
          )}
          {discount.nature && (
            <span className="block text-xs text-ink-muted">
              {discount.nature}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

function LineTaxes({ line }: { line: Line }) {
  if (line.taxes.length === 0) {
    return <span className="text-ink-muted">—</span>;
  }
  return (
    <ul className="space-y-1">
      {line.taxes.map((tax, index) => (
        <li key={index}>
          <Decimal amount={tax.amount} />
          <span className="block text-xs text-ink-muted">
            {[
              tax.code?.label ?? tax.codeOther,
              tax.rate && percentText(tax.rate),
              tax.ivaRate && !tax.rate
                ? keepPercent(tax.ivaRate.label)
                : undefined,
            ]
              .filter(Boolean)
              .join("\u00a0· ")}
          </span>
          {tax.exportAmount && (
            <span className="block text-xs text-ink-muted">
              Monto de exportación: {formatDecimal(tax.exportAmount)}
            </span>
          )}
          {tax.exemption && (
            <span className="block text-xs text-ink-muted">
              Exoneración
              {tax.exemption.number && ` ${tax.exemption.number}`}
              {tax.exemption.amount &&
                `: ${formatDecimal(tax.exemption.amount)}`}
            </span>
          )}
        </li>
      ))}
      {line.netTax && line.taxes.length > 1 && (
        <li className="text-xs text-ink-muted">
          Neto: {formatDecimal(line.netTax)}
        </li>
      )}
    </ul>
  );
}

const TH = "px-2 pt-1 pb-2 font-medium first:pl-0 last:pr-0";
const TD = "px-2 py-2.5 first:pl-0 last:pr-0";

function LinesTable({
  lines,
  caption,
}: {
  lines: readonly Line[];
  caption: string;
}) {
  return (
    <table className="lines-table hidden w-full border-collapse text-sm @[52rem]:table">
      <caption className="sr-only">Líneas del detalle. {caption}</caption>
      <thead>
        <tr className="border-y border-line-strong/70 text-left align-bottom text-xs leading-tight text-ink-muted">
          <th scope="col" className={TH}>
            #
          </th>
          <th scope="col" className={TH}>
            Detalle
          </th>
          <th scope="col" className={`${TH} text-right`}>
            Cantidad
          </th>
          <th scope="col" className={`${TH} text-right`}>
            Precio unitario
          </th>
          <th scope="col" className={`${TH} text-right`}>
            Monto total
          </th>
          <th scope="col" className={`${TH} text-right`}>
            Descuentos
          </th>
          <th scope="col" className={`${TH} text-right`}>
            Subtotal
          </th>
          <th scope="col" className={`${TH} text-right`}>
            Impuestos
          </th>
          <th scope="col" className={`${TH} text-right`}>
            Total de la línea
          </th>
        </tr>
      </thead>
      <tbody>
        {lines.map((line, index) => (
          <tr
            key={index}
            className="border-b border-line align-top last:border-line-strong/70"
          >
            <td className={`${TD} text-ink-muted tabular-nums`}>
              {line.number ?? index + 1}
            </td>
            <td className={`${TD} min-w-40 [overflow-wrap:anywhere]`}>
              {line.detail ?? (
                <span className="text-ink-muted">Sin detalle</span>
              )}
              <LineCodes line={line} />
            </td>
            <td className={`${TD} text-right tabular-nums`}>
              {quantityText(line) ?? "—"}
            </td>
            <td className={`${TD} text-right`}>
              <Decimal amount={line.unitPrice} />
            </td>
            <td className={`${TD} text-right`}>
              <Decimal amount={line.total} />
            </td>
            <td className={`${TD} text-right`}>
              <LineDiscounts line={line} />
            </td>
            <td className={`${TD} text-right`}>
              <Decimal amount={line.subtotal} />
            </td>
            <td className={`${TD} text-right`}>
              <LineTaxes line={line} />
            </td>
            <td className={`${TD} text-right font-semibold`}>
              <Decimal amount={line.lineTotal} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ListField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="text-right">{children}</dd>
    </div>
  );
}

// The quantity and unit price under the detail of a collapsed row ("2 Unid × 5 000,00").
function unitLine(line: Line): string | undefined {
  const quantity = quantityText(line);
  if (!line.unitPrice) return quantity;
  const price = formatDecimal(line.unitPrice);
  return quantity ? `${quantity} × ${price}` : price;
}

function LinesList({ lines }: { lines: readonly Line[] }) {
  return (
    <ol className="lines-list divide-y divide-line border-y border-line-strong/70 @[52rem]:hidden">
      {lines.map((line, index) => (
        <li key={index}>
          <details className="group">
            <summary className="flex min-h-11 cursor-pointer list-none items-start gap-2 py-3 [&::-webkit-details-marker]:hidden">
              <ChevronRight
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-accent group-open:rotate-90 motion-safe:transition-transform"
              />
              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                <span className="block">
                  <span className="text-ink-muted tabular-nums">
                    {line.number ?? index + 1}.{" "}
                  </span>
                  {line.detail ?? "Sin detalle"}
                </span>
                {unitLine(line) && (
                  <span className="mt-0.5 block text-sm text-ink-muted tabular-nums">
                    {unitLine(line)}
                  </span>
                )}
              </span>
              <span className="shrink-0 font-semibold">
                <Decimal amount={line.lineTotal} />
              </span>
            </summary>
            <div className="pb-4 pl-7 text-sm">
              <LineCodes line={line} />
              <dl className="mt-2 divide-y divide-line/70">
                <ListField label="Cantidad">
                  <span className="tabular-nums">
                    {quantityText(line) ?? "—"}
                  </span>
                </ListField>
                <ListField label="Precio unitario">
                  <Decimal amount={line.unitPrice} />
                </ListField>
                <ListField label="Monto total">
                  <Decimal amount={line.total} />
                </ListField>
                <ListField label="Descuentos">
                  <LineDiscounts line={line} />
                </ListField>
                <ListField label="Subtotal">
                  <Decimal amount={line.subtotal} />
                </ListField>
                <ListField label="Impuestos">
                  <LineTaxes line={line} />
                </ListField>
                <ListField label="Total de la línea">
                  <Decimal amount={line.lineTotal} />
                </ListField>
              </dl>
            </div>
          </details>
        </li>
      ))}
    </ol>
  );
}

/** The detail: a semantic table when the sheet is wide and expandable rows when it is narrow. */
export function LinesSection({ document }: { document: VoucherDocument }) {
  const { lines } = document;
  if (lines.length === 0) return null;
  const currency = document.summary?.currency?.code;
  const caption = currency
    ? `Montos en ${currency}.`
    : "Montos sin moneda indicada en el XML.";
  return (
    <Section title="Detalle">
      <p className="-mt-1 mb-3 text-sm text-ink-muted">
        {lines.length === 1 ? "1 línea" : `${lines.length} líneas`}. {caption}
      </p>
      <LinesTable lines={lines} caption={caption} />
      <LinesList lines={lines} />
    </Section>
  );
}
