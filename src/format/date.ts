const ISO_DATE_TIME =
  /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?)?(Z|[+-]\d{2}:\d{2})?$/;

/**
 * Day, month, year and time exactly as written, with the offset of the XML (for example
 * "15/12/2026 10:30:00 (UTC-06:00)"). It is never converted to the reader's time zone, and a value
 * that is not an ISO date is returned unchanged.
 */
export function formatDateTime(value: string): string {
  const match = ISO_DATE_TIME.exec(value);
  if (!match) return value;
  const [, year, month, day, hours, minutes, seconds, offset] = match;
  const date = `${day}/${month}/${year}`;
  const time = hours
    ? ` ${hours}:${minutes}${seconds ? `:${seconds}` : ""}`
    : "";
  const zone = offset ? ` (UTC${offset === "Z" ? "" : offset})` : "";
  return `${date}${time}${zone}`;
}
