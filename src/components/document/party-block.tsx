import type { MessageParty, Party } from "@/domain";
import { formatIdentification } from "@/format";
import { locationText, phoneText } from "./values";

/** A party as a document shows it: the name first, then its identification and contact details. */
export function PartyBlock({
  title,
  party,
}: {
  title: string;
  party: MessageParty & Partial<Party>;
}) {
  const id = party.identification;
  const address = locationText(party.location);
  const phone = phoneText(party.phone);
  const emails = party.emails ?? [];
  return (
    <div className="min-w-0 [overflow-wrap:anywhere]">
      <h4 className="text-sm font-semibold text-accent">{title}</h4>
      <p className="mt-1.5 text-[1.0625rem] leading-snug font-semibold">
        {party.name ?? (
          <span className="font-normal text-ink-muted">
            Sin nombre en el XML
          </span>
        )}
      </p>
      {party.commercialName && (
        <p className="leading-snug">{party.commercialName}</p>
      )}
      <div className="mt-1.5 space-y-0.5 text-sm text-ink-muted">
        {(id?.number || id?.type) && (
          <p>
            {id.type && <span>{id.type.label} </span>}
            {id.number && (
              <span className="text-ink tabular-nums">
                {formatIdentification(id.number, id.type?.code)}
              </span>
            )}
          </p>
        )}
        {address && <p>{address}</p>}
        {party.foreignAddress && (
          <p>Dirección en el extranjero: {party.foreignAddress}</p>
        )}
        {phone && <p>Teléfono {phone}</p>}
        {emails.map((email) => (
          <p key={email}>{email}</p>
        ))}
      </div>
    </div>
  );
}
