import { CircleAlert } from "lucide-react";
import type { ReadError } from "@/domain";

/** What was detected and how to continue. Nothing of the previous document stays on screen. */
export function ReadErrorAlert({
  error,
  fileName,
}: {
  error: ReadError;
  fileName?: string;
}) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-danger-edge bg-danger-soft px-4 py-5 text-danger-ink sm:px-6"
    >
      <p className="flex items-start gap-2 text-lg font-semibold">
        <CircleAlert aria-hidden="true" className="mt-1 size-5 shrink-0" />
        <span className="[overflow-wrap:anywhere]">
          {fileName ? `No se pudo abrir «${fileName}».` : "No se pudo abrir."}{" "}
          {error.title}
        </span>
      </p>
      <p className="mt-2 pl-7">{error.hint}</p>
    </div>
  );
}
