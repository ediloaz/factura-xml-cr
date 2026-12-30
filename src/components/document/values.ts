import type { CodedValue, Identification, Location, Phone } from "@/domain";
import { formatIdentification, formatQuantity } from "@/format";

const DECIMAL = /^\d+(\.\d+)?$/;

/** "02 · Corrige monto"; with the free text of an "other" code, "99 · Otros: <text>". */
export function codeText(
  value: CodedValue | undefined,
  other?: string,
): string | undefined {
  if (!value) return other;
  const text = `${value.code} · ${value.label}`;
  return other ? `${text}: ${other}` : text;
}

export function identificationText(
  identification: Identification | undefined,
): string | undefined {
  if (!identification?.number) return identification?.type?.label;
  const number = formatIdentification(
    identification.number,
    identification.type?.code,
  );
  return identification.type
    ? `${number} (${identification.type.label})`
    : number;
}

export function phoneText(phone: Phone | undefined): string | undefined {
  if (!phone?.number) return undefined;
  return phone.countryCode
    ? `+${phone.countryCode} ${phone.number}`
    : phone.number;
}

/** The address as written, with the province, canton and district codes of the XML. */
export function locationText(
  location: Location | undefined,
): string | undefined {
  if (!location) return undefined;
  const codes = [
    location.province && `provincia ${location.province}`,
    location.canton && `cantón ${location.canton}`,
    location.district && `distrito ${location.district}`,
  ].filter(Boolean);
  const parts = [
    location.details,
    location.neighborhood,
    codes.length > 0 ? `Códigos: ${codes.join(", ")}` : undefined,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(". ") : undefined;
}

/** A rate or percentage as written ("13.00" → "13 %"); anything else keeps its text. */
export function percentText(rate: string): string {
  const value = DECIMAL.test(rate)
    ? formatQuantity({ raw: rate, value: "ok" })
    : rate;
  return keepPercent(`${value} %`);
}

/** A no-break space keeps a percent sign with its number in a narrow column ("Tarifa general 13 %"). */
export function keepPercent(text: string): string {
  return text.replace(/ %/g, "\u00a0%");
}
