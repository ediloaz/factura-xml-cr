import { Fragment, useId, type ReactNode } from "react";
import type { Amount } from "@/domain";
import { formatDateTime, formatMoney } from "@/format";

/**
 * A part of the sheet with its own heading. Blocks that already read as what they are (the parties,
 * the operation strip, the totals) keep the heading for assistive technology only.
 */
export function Section({
  title,
  children,
  hideTitle = false,
  aside,
  className = "",
}: {
  title: string;
  children: ReactNode;
  hideTitle?: boolean;
  aside?: ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={`doc-section mt-8 ${className}`}>
      {hideTitle ? (
        <h3 id={id} className="sr-only">
          {title}
        </h3>
      ) : (
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 id={id} className="text-sm font-semibold text-accent">
            {title}
          </h3>
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}

/** A compact grid of facts, a short label over each value, for strips of data. */
export function Facts({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <dl
      className={`grid grid-cols-1 gap-x-6 gap-y-4 @[18rem]:grid-cols-2 ${className}`}
    >
      {children}
    </dl>
  );
}

/** One fact; nothing is rendered when the XML does not carry it. */
export function Fact({
  label,
  children,
  wide = false,
  className = "",
}: {
  label: string;
  children: ReactNode;
  wide?: boolean;
  className?: string;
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
    <div className={`min-w-0 ${wide ? "col-span-full" : ""} ${className}`}>
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className="mt-0.5 text-[0.9375rem] [overflow-wrap:anywhere]">
        {children}
      </dd>
    </div>
  );
}

/** A label and an amount on one line, for totals. */
export function AmountRow({
  label,
  children,
  tone = "normal",
}: {
  label: ReactNode;
  children: ReactNode;
  tone?: "normal" | "muted" | "nested" | "total";
}) {
  const styles = {
    normal: "py-1.5",
    muted: "py-1 text-sm text-ink-muted",
    nested: "py-1 pl-4 text-sm text-ink-muted",
    total: "mt-2 border-t-2 border-ink pt-3 text-lg font-semibold",
  }[tone];
  return (
    <div className={`flex items-baseline justify-between gap-6 ${styles}`}>
      <dt className="min-w-0">{label}</dt>
      <dd className="shrink-0 text-right tabular-nums">{children}</dd>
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

/**
 * Keys, consecutive numbers and codes, monospaced. Given the sizes of its parts, a number of exactly
 * that length is spaced into them; the gaps are margins, so a copied selection keeps the digits
 * together, and a line only breaks between parts.
 */
export function Digits({
  children,
  groups,
}: {
  children: string;
  groups?: readonly number[];
}) {
  const parts = splitDigits(children, groups);
  return (
    <span className="font-mono text-[0.95em] [overflow-wrap:anywhere] tabular-nums">
      {parts.map((part, index) => (
        <Fragment key={index}>
          {index > 0 && <wbr />}
          <span className={index < parts.length - 1 ? "mr-[0.5ch]" : undefined}>
            {part}
          </span>
        </Fragment>
      ))}
    </span>
  );
}

function splitDigits(value: string, groups?: readonly number[]): string[] {
  if (!groups) return [value];
  const length = groups.reduce((sum, size) => sum + size, 0);
  if (!/^\d+$/.test(value) || value.length !== length) return [value];
  let start = 0;
  return groups.map((size) => value.slice(start, (start += size)));
}

/** The parts of a 50-digit key: country, date, issuer id, consecutive, situation and security code. */
export const KEY_GROUPS = [3, 6, 12, 20, 1, 8] as const;

/** The parts of a 20-digit consecutive: branch, terminal, document type and number. */
export const CONSECUTIVE_GROUPS = [3, 5, 2, 10] as const;

/** A date with its own offset; a narrow column breaks it between date, time and offset only. */
export function DateTime({ value }: { value: string }) {
  const words = formatDateTime(value).split(" ");
  return (
    <span className="tabular-nums">
      {words.map((word, index) => (
        <Fragment key={index}>
          {index > 0 && " "}
          <span className="whitespace-nowrap">{word}</span>
        </Fragment>
      ))}
    </span>
  );
}

export const NOT_IN_XML = "No consta en el XML";
