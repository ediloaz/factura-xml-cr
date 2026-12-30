import type { NodeReader } from "@/xml/reader";

import {
  describeCode,
  IDENTIFICATION_TYPES,
  type CodeCatalog,
  type CodedValue,
} from "../codes";
import type { Amount, Identification, Location, Party, Phone } from "../model";

const DECIMAL = /^-?\d+(?:\.\d{1,5})?$/;

/** Non-empty text at the path; an empty element reads as absent. */
export function textAt(
  reader: NodeReader | undefined,
  ...path: string[]
): string | undefined {
  const text = reader?.text(...path);
  return text === "" ? undefined : text;
}

/** A decimal kept as written. A present element that is not a decimal (even empty) is `invalid`. */
export function amountAt(
  reader: NodeReader | undefined,
  ...path: string[]
): Amount | undefined {
  const raw = reader?.text(...path);
  if (raw === undefined) return undefined;
  return DECIMAL.test(raw) ? { raw, value: "ok" } : { raw, value: "invalid" };
}

export function codeAt(
  reader: NodeReader | undefined,
  catalog: CodeCatalog,
  ...path: string[]
): CodedValue | undefined {
  const code = textAt(reader, ...path);
  return code === undefined ? undefined : describeCode(catalog, code);
}

/** Drops keys whose value is `undefined`, so an empty group reads as absent. */
export function compact<T extends object>(value: T): T | undefined {
  const entries = Object.entries(value).filter(
    ([, field]) => field !== undefined,
  );
  return entries.length > 0 ? (Object.fromEntries(entries) as T) : undefined;
}

export function readIdentification(
  reader: NodeReader | undefined,
): Identification | undefined {
  if (!reader) return undefined;
  return compact<Identification>({
    type: codeAt(reader, IDENTIFICATION_TYPES, "Tipo"),
    number: textAt(reader, "Numero"),
  });
}

function readLocation(reader: NodeReader | undefined): Location | undefined {
  if (!reader) return undefined;
  return compact<Location>({
    province: textAt(reader, "Provincia"),
    canton: textAt(reader, "Canton"),
    district: textAt(reader, "Distrito"),
    neighborhood: textAt(reader, "Barrio"),
    details: textAt(reader, "OtrasSenas"),
  });
}

function readPhone(reader: NodeReader | undefined): Phone | undefined {
  if (!reader) return undefined;
  return compact<Phone>({
    countryCode: textAt(reader, "CodigoPais"),
    number: textAt(reader, "NumTelefono"),
  });
}

export function readParty(reader: NodeReader | undefined): Party | undefined {
  if (!reader) return undefined;
  const emails = reader
    .all("CorreoElectronico")
    .map((email) => textAt(email))
    .filter((email): email is string => email !== undefined);
  const details = compact({
    name: textAt(reader, "Nombre"),
    commercialName: textAt(reader, "NombreComercial"),
    identification: readIdentification(reader.at("Identificacion")),
    location: readLocation(reader.at("Ubicacion")),
    foreignAddress: textAt(reader, "OtrasSenasExtranjero"),
    phone: readPhone(reader.at("Telefono")),
  });
  if (!details && emails.length === 0) return undefined;
  return { ...details, emails };
}
