import { useCallback, useEffect, useReducer, useRef } from "react";
import { readXmlFile, readXmlText, type ReadResult } from "@/domain";
import { DEFAULT_DEMO_EXAMPLE_ID, DEMO_EXAMPLES } from "@/fixtures/index";

export const DEMO_HASH = "#demo";

/** What the list knows about a file: only a label, never its document. */
export type EntryStatus =
  | { readonly state: "pending" }
  | { readonly state: "ok"; readonly label: string }
  | { readonly state: "error"; readonly label: string };

export interface FileEntry {
  readonly id: number;
  readonly file: File;
  readonly status: EntryStatus;
}

/** `result` is undefined while the active document is being read. */
export type ViewerState =
  | { readonly mode: "empty" }
  | {
      readonly mode: "files";
      readonly entries: readonly FileEntry[];
      readonly activeId: number;
      readonly result?: ReadResult;
    }
  | {
      readonly mode: "demo";
      readonly exampleId: string;
      readonly result: ReadResult;
    };

type Action =
  | { readonly type: "select"; readonly entries: readonly FileEntry[] }
  | { readonly type: "activate"; readonly id: number }
  | {
      readonly type: "status";
      readonly id: number;
      readonly status: EntryStatus;
    }
  | { readonly type: "read"; readonly id: number; readonly result: ReadResult }
  | {
      readonly type: "demo";
      readonly exampleId: string;
      readonly result: ReadResult;
    }
  | { readonly type: "leave-demo" }
  | { readonly type: "clear" };

const EMPTY: ViewerState = { mode: "empty" };

function statusOf(result: ReadResult): EntryStatus {
  return result.ok
    ? { state: "ok", label: result.document.type.name }
    : { state: "error", label: "No se pudo abrir" };
}

function withStatus(
  entries: readonly FileEntry[],
  id: number,
  status: EntryStatus,
): readonly FileEntry[] {
  return entries.map((entry) =>
    entry.id === id ? { ...entry, status } : entry,
  );
}

function reducer(state: ViewerState, action: Action): ViewerState {
  switch (action.type) {
    case "select": {
      const first = action.entries[0];
      return first
        ? { mode: "files", entries: action.entries, activeId: first.id }
        : EMPTY;
    }
    case "activate":
      // Switching drops the previous view, type and errors before the next file is read.
      return state.mode === "files"
        ? { mode: "files", entries: state.entries, activeId: action.id }
        : state;
    case "status":
      return state.mode === "files"
        ? {
            ...state,
            entries: withStatus(state.entries, action.id, action.status),
          }
        : state;
    case "read":
      return state.mode === "files" && state.activeId === action.id
        ? {
            ...state,
            entries: withStatus(
              state.entries,
              action.id,
              statusOf(action.result),
            ),
            result: action.result,
          }
        : state;
    case "demo":
      return {
        mode: "demo",
        exampleId: action.exampleId,
        result: action.result,
      };
    case "leave-demo":
      return state.mode === "demo" ? EMPTY : state;
    case "clear":
      return EMPTY;
  }
}

function dropDemoHash() {
  if (window.location.hash === DEMO_HASH) {
    window.history.replaceState(
      window.history.state,
      "",
      window.location.pathname + window.location.search,
    );
  }
}

/**
 * The viewer's state: the local list of files, the one active document and the demo. Every read
 * takes a token; a result whose token is no longer current is discarded, so a slow read never
 * replaces the current selection. Only the active document's model is kept.
 */
export function useViewer() {
  const [state, dispatch] = useReducer(reducer, EMPTY);
  const readToken = useRef(0);
  const selectionToken = useRef(0);
  const nextId = useRef(0);

  const readActive = useCallback(async (entry: FileEntry) => {
    const token = ++readToken.current;
    dispatch({ type: "activate", id: entry.id });
    const result = await readXmlFile(entry.file);
    if (token === readToken.current) {
      dispatch({ type: "read", id: entry.id, result });
    }
  }, []);

  // The rest of the list is read one file at a time, only to label it; each model is dropped.
  const labelRest = useCallback(async (entries: readonly FileEntry[]) => {
    const token = selectionToken.current;
    for (const entry of entries) {
      const result = await readXmlFile(entry.file);
      if (token !== selectionToken.current) return;
      dispatch({ type: "status", id: entry.id, status: statusOf(result) });
    }
  }, []);

  const openFiles = useCallback(
    (files: readonly File[]) => {
      if (files.length === 0) return;
      selectionToken.current++;
      dropDemoHash();
      const entries = files.map((file): FileEntry => ({
        id: ++nextId.current,
        file,
        status: { state: "pending" },
      }));
      dispatch({ type: "select", entries });
      const [first, ...rest] = entries;
      if (first) void readActive(first).then(() => labelRest(rest));
    },
    [readActive, labelRest],
  );

  const activate = useCallback(
    (id: number) => {
      if (state.mode !== "files" || state.activeId === id) return;
      const entry = state.entries.find((item) => item.id === id);
      if (entry) void readActive(entry);
    },
    [state, readActive],
  );

  const openExample = useCallback(async (exampleId: string) => {
    const example = DEMO_EXAMPLES.find((item) => item.id === exampleId);
    if (!example) return;
    const token = ++readToken.current;
    selectionToken.current++;
    const text = await example.load();
    if (token !== readToken.current) return;
    // The examples go through the same reader as any file.
    dispatch({ type: "demo", exampleId, result: readXmlText(text) });
  }, []);

  const clear = useCallback(() => {
    readToken.current++;
    selectionToken.current++;
    dropDemoHash();
    dispatch({ type: "clear" });
  }, []);

  useEffect(() => {
    // Going back from `#demo` leaves the demo; other fragments, like the skip link, do not.
    function syncWithHash() {
      if (window.location.hash === DEMO_HASH) {
        void openExample(DEFAULT_DEMO_EXAMPLE_ID);
      } else if (window.location.hash === "") {
        dispatch({ type: "leave-demo" });
      }
    }
    if (window.location.hash === DEMO_HASH) {
      void openExample(DEFAULT_DEMO_EXAMPLE_ID);
    }
    window.addEventListener("hashchange", syncWithHash);
    return () => window.removeEventListener("hashchange", syncWithHash);
  }, [openExample]);

  return { state, openFiles, activate, openExample, clear };
}
