import type { Amount } from "@/domain/model";

const LOCALE = "es-CR";
const MAX_FRACTION_DIGITS = 5;
const MONEY_FRACTION_DIGITS = 2;

// CLDR writes USD as its ISO code in es-CR; the viewer shows the local "US$" instead.
const LOCAL_SYMBOLS: Readonly<Record<string, string>> = { USD: "US$" };

// Intl formats the decimal string itself (ES2023), so no digit is lost to floating point.
function decimalString(amount: Amount): Intl.StringNumericLiteral {
  return amount.raw as Intl.StringNumericLiteral;
}

/** A decimal with up to five fraction digits, never rounded. An invalid value is returned as written. */
export function formatDecimal(
  amount: Amount,
  minimumFractionDigits = MONEY_FRACTION_DIGITS,
): string {
  if (amount.value === "invalid") return amount.raw;
  return new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits,
    maximumFractionDigits: MAX_FRACTION_DIGITS,
  }).format(decimalString(amount));
}

/** Quantities and rates: only the fraction digits the XML gives. */
export function formatQuantity(amount: Amount): string {
  return formatDecimal(amount, 0);
}

function currencyFormat(currency: string): Intl.NumberFormat | undefined {
  try {
    return new Intl.NumberFormat(LOCALE, {
      style: "currency",
      currency,
      minimumFractionDigits: MONEY_FRACTION_DIGITS,
      maximumFractionDigits: MAX_FRACTION_DIGITS,
    });
  } catch {
    return undefined;
  }
}

/**
 * An amount in the document's currency: colones as ₡, dollars as US$, any other currency with its
 * ISO code. Without a currency the number goes without a symbol: colones are never assumed.
 */
export function formatMoney(amount: Amount, currency?: string): string {
  if (amount.value === "invalid") return amount.raw;
  if (!currency) return formatDecimal(amount);
  const format = currencyFormat(currency);
  if (!format) return `${currency} ${formatDecimal(amount)}`;
  const symbol = LOCAL_SYMBOLS[currency];
  return format
    .formatToParts(decimalString(amount))
    .map((part) => (part.type === "currency" && symbol ? symbol : part.value))
    .join("");
}
