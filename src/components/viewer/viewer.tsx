"use client";

import { FolderOpen, X } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { DocumentView } from "@/components/document/document-view";
import type { ReadResult } from "@/domain";
import { BUTTON_STYLES } from "./button-styles";
import { DEMO_BOOT_ATTRIBUTE } from "./demo-boot";
import { DemoPicker } from "./demo-picker";
import { FileList } from "./file-list";
import { OpenPanel } from "./open-panel";
import { PrintButton, PrintHelp } from "./print-action";
import { ReadErrorAlert } from "./read-error-alert";
import { DEMO_HASH, useViewer } from "./use-viewer";

const ACCEPTED_TYPES = ".xml,text/xml,application/xml";

function hasFiles(event: DragEvent) {
  return event.dataTransfer.types.includes("Files");
}

function ActiveDocument({
  result,
  fileName,
  sample,
}: {
  result?: ReadResult;
  fileName?: string;
  sample: boolean;
}) {
  if (!result) {
    return (
      <p role="status" className="rounded-lg bg-paper p-6 text-ink-muted">
        Leyendo el archivo…
      </p>
    );
  }
  if (!result.ok) {
    return <ReadErrorAlert error={result.error} fileName={fileName} />;
  }
  return (
    <DocumentView
      document={result.document}
      warnings={result.warnings}
      sample={sample}
    />
  );
}

/**
 * The viewer island. A single file input serves every "open" action; files are read in memory, one
 * active document at a time, and nothing about them is stored or sent.
 */
export function Viewer() {
  const { state, openFiles, activate, openExample, clear } = useViewer();
  const inputRef = useRef<HTMLInputElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const previousMode = useRef(state.mode);
  const [dragging, setDragging] = useState(false);

  // When the control that had the focus disappears, the focus follows to what replaced it. A demo
  // link that just booted had no such control: its room is released and the page stays at the top,
  // since moving the focus would scroll it in the same frame the example appears.
  useEffect(() => {
    const before = previousMode.current;
    previousMode.current = state.mode;
    if (before === state.mode) return;
    const root = document.documentElement;
    if (state.mode !== "empty" && root.hasAttribute(DEMO_BOOT_ATTRIBUTE)) {
      root.removeAttribute(DEMO_BOOT_ATTRIBUTE);
      return;
    }
    const focusLost =
      !document.activeElement || document.activeElement === document.body;
    if (!focusLost) return;
    if (state.mode === "empty") openButtonRef.current?.focus();
    else resultRef.current?.focus();
  }, [state.mode]);

  function pickFiles() {
    inputRef.current?.click();
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    // Emptied right away, so choosing the same files again still triggers a change.
    event.currentTarget.value = "";
    openFiles(files);
  }

  function tryExample() {
    window.location.hash = DEMO_HASH;
  }

  function clearAll() {
    if (inputRef.current) inputRef.current.value = "";
    clear();
  }

  function handleDragOver(event: DragEvent<HTMLElement>) {
    if (!hasFiles(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    setDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setDragging(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLElement>) {
    if (!hasFiles(event)) return;
    event.preventDefault();
    setDragging(false);
    openFiles(Array.from(event.dataTransfer.files));
  }

  const activeEntry =
    state.mode === "files"
      ? state.entries.find((entry) => entry.id === state.activeId)
      : undefined;
  const showList = state.mode === "files" && state.entries.length > 1;
  // Printing and its help only exist while there is a document to print.
  const printable = state.mode !== "empty" && state.result?.ok === true;

  return (
    <section
      aria-label="Visor de XML"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="viewer"
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPTED_TYPES}
        onChange={handleChange}
        tabIndex={-1}
        aria-label="Elegir archivos XML"
        className="sr-only"
      />
      {state.mode === "empty" ? (
        <OpenPanel
          onOpen={pickFiles}
          onTryExample={tryExample}
          openButtonRef={openButtonRef}
          dragging={dragging}
        />
      ) : (
        <>
          <div className="viewer-toolbar mb-5 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {printable && <PrintButton />}
              <button
                type="button"
                onClick={pickFiles}
                className={BUTTON_STYLES.secondary}
              >
                <FolderOpen aria-hidden="true" className="size-5" />
                Abrir otro XML
              </button>
              <button
                type="button"
                onClick={clearAll}
                className={BUTTON_STYLES.quiet}
              >
                <X aria-hidden="true" className="size-5" />
                Limpiar todo
              </button>
            </div>
            {state.mode === "demo" && (
              <DemoPicker
                exampleId={state.exampleId}
                onChange={(id) => void openExample(id)}
              />
            )}
            {printable && (
              <div className="sm:basis-full">
                <PrintHelp />
              </div>
            )}
          </div>
          {dragging && (
            <p className="mb-4 rounded-md border-2 border-dashed border-accent bg-accent-soft p-4 text-center font-medium text-on-accent-soft">
              Soltá los archivos para abrirlos.
            </p>
          )}
          <div
            className={
              showList
                ? "grid gap-6 lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] lg:items-start"
                : undefined
            }
          >
            {state.mode === "files" && showList && (
              <FileList
                entries={state.entries}
                activeId={state.activeId}
                onActivate={activate}
              />
            )}
            <div ref={resultRef} tabIndex={-1} className="min-w-0 outline-none">
              <ActiveDocument
                key={
                  state.mode === "files"
                    ? `file-${state.activeId}`
                    : `demo-${state.exampleId}`
                }
                result={state.result}
                fileName={activeEntry?.file.name}
                sample={state.mode === "demo"}
              />
            </div>
          </div>
        </>
      )}
    </section>
  );
}
