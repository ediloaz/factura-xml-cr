import { DOCUMENT_TYPES } from "@/domain";
import { DEMO_EXAMPLES } from "@/fixtures/index";

const OPTIONS = DEMO_EXAMPLES.map((example) => ({
  id: example.id,
  name:
    DOCUMENT_TYPES.find((type) => type.kind === example.kind)?.name ??
    example.kind,
}));

/** Only in the demo: one synthetic example of each of the nine formats. */
export function DemoPicker({
  exampleId,
  onChange,
}: {
  exampleId: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="demo-picker flex w-full flex-col gap-1.5 sm:ml-auto sm:w-auto sm:flex-row sm:items-center sm:gap-2.5">
      <label
        htmlFor="demo-example"
        className="text-sm font-medium text-ink-muted"
      >
        Ejemplo ficticio
      </label>
      <select
        id="demo-example"
        value={exampleId}
        onChange={(event) => onChange(event.currentTarget.value)}
        className="min-h-11 w-full min-w-0 rounded-md border border-line-strong bg-paper px-3 text-ink sm:w-auto sm:pointer-fine:min-h-9 sm:pointer-fine:text-sm"
      >
        {OPTIONS.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
    </div>
  );
}
