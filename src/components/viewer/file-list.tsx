import { CircleAlert, FileText, LoaderCircle } from "lucide-react";
import type { FileEntry } from "./use-viewer";

function StatusLine({ entry }: { entry: FileEntry }) {
  const { status } = entry;
  if (status.state === "pending") {
    return (
      <span className="flex items-center gap-1.5 text-ink-muted">
        <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />
        Leyendo…
      </span>
    );
  }
  if (status.state === "error") {
    return (
      <span className="flex items-center gap-1.5 text-danger-ink">
        <CircleAlert aria-hidden="true" className="size-3.5" />
        {status.label}
      </span>
    );
  }
  return <span className="text-ink-muted">{status.label}</span>;
}

/** The local list of the selection: one document is active at a time, amounts are never added up. */
export function FileList({
  entries,
  activeId,
  onActivate,
}: {
  entries: readonly FileEntry[];
  activeId: number;
  onActivate: (id: number) => void;
}) {
  return (
    <nav aria-label="Archivos abiertos" className="file-list min-w-0">
      <p className="mb-2 text-sm text-ink-muted">
        {entries.length} archivos. Se muestra uno a la vez.
      </p>
      <ul className="space-y-1.5">
        {entries.map((entry) => {
          const active = entry.id === activeId;
          return (
            <li key={entry.id}>
              <button
                type="button"
                aria-current={active ? "true" : undefined}
                onClick={() => onActivate(entry.id)}
                className={`flex min-h-11 w-full items-start gap-2 rounded-md border px-3 py-2 text-left ${
                  active
                    ? "border-accent bg-accent-soft"
                    : "border-line bg-paper hover:bg-sunken"
                }`}
              >
                <FileText
                  aria-hidden="true"
                  className={`mt-0.5 size-4 shrink-0 ${active ? "text-accent" : "text-ink-muted"}`}
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium [overflow-wrap:anywhere]">
                    {entry.file.name}
                  </span>
                  <span className="mt-0.5 block text-sm">
                    <StatusLine entry={entry} />
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
