import { useId } from "react";
import type { ParsedDocument, Warning } from "@/domain";
import { DocumentHeader } from "./document-header";
import { MessageView } from "./message-view";
import { Notices, Warnings } from "./notices";
import { VoucherView } from "./voucher-sections";

/** The active document as a paper sheet: mandatory header first, then its own view and the notices. */
export function DocumentView({
  document,
  warnings,
  sample = false,
}: {
  document: ParsedDocument;
  warnings: readonly Warning[];
  sample?: boolean;
}) {
  const headingId = useId();
  return (
    <article
      aria-labelledby={headingId}
      className="doc-sheet @container min-w-0 rounded-md border border-line bg-paper px-5 py-7 shadow-sheet sm:px-10 sm:py-10"
    >
      <DocumentHeader
        document={document}
        sample={sample}
        headingId={headingId}
      />
      <Warnings warnings={warnings} />
      {document.family === "voucher" ? (
        <VoucherView document={document} />
      ) : (
        <MessageView document={document} />
      )}
      <Notices sample={sample} />
    </article>
  );
}
