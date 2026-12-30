import { useId, type ReactNode } from "react";
import type { Amount } from "@/domain";
import { formatMoney } from "@/format";

export function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className="doc-section mt-7 border-t border-line pt-5"
    >
      <h3 id={id} className="text-lg font-semibold tracking-tight">
        {title}
      </h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export function Fields({ children }: { children: ReactNode }) {
  return <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">{children}</dl>;
}

/** A labelled value; nothing is rendered when the XML does not carry it. */
export function Field({
  label,
  children,
  wide = false,
}: {
  label: string;
  children: ReactNode;
  wide?: boolean;
}) {
  if (
    children === undefined ||
    children === null ||
    children === false ||
    children === ""
  ) {
    return null;
  }
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd className="mt-0.5 [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

/** A label and an amount on one line, for totals. */
export function AmountRow({
  label,
  children,
  strong = false,
}: {
  label: string;
  children: ReactNode;
  strong?: boolean;
}) {
  return (
    <div
      className={`flex items-baseline justify-between gap-4 py-2 ${strong ? "text-lg font-semibold" : ""}`}
    >
      <dt className="min-w-0">{label}</dt>
      <dd className="text-right tabular-nums">{children}</dd>
    </div>
  );
}

/** An amount as declared. A value that is not a decimal is shown as written and flagged. */
export function Money({
  amount,
  currency,
}: {
  amount: Amount;
  currency?: string;
}) {
  return (
    <span className="tabular-nums">
      {formatMoney(amount, currency)}
      {amount.value === "invalid" && (
        <span className="ml-1 text-sm font-normal text-warn-ink">
          (no es un número válido)
        </span>
      )}
    </span>
  );
}

/** Keys, consecutive numbers and codes: monospaced and allowed to wrap anywhere. */
export function Digits({ children }: { children: ReactNode }) {
  return (
    <span className="font-mono text-[0.95em] break-all tabular-nums">
      {children}
    </span>
  );
}

export const NOT_IN_XML = "No consta en el XML";
