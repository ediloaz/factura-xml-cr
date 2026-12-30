const PHYSICAL_ID = /^(\d)(\d{4})(\d{4})$/;
const LEGAL_ID = /^(\d)(\d{3})(\d{6})$/;

/**
 * Groups the digits of a national ID the way it is usually written (1-0234-0567, 3-101-123456).
 * Every digit is kept; any other type or shape is returned as written.
 */
export function formatIdentification(
  number: string,
  typeCode?: string,
): string {
  const pattern =
    typeCode === "01" ? PHYSICAL_ID : typeCode === "02" ? LEGAL_ID : undefined;
  const groups = pattern?.exec(number);
  return groups ? groups.slice(1).join("-") : number;
}
