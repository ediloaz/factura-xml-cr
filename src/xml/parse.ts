import { MAX_DEPTH, MAX_ELEMENTS } from "./limits";

export type ParseFailure = "malformed" | "limits";

export type ParseResult =
  { ok: true; root: Element } | { ok: false; code: ParseFailure };

// Chromium and WebKit report errors as an XHTML element inside the tree; Gecko and jsdom replace the root.
const PARSER_ERROR_NAMESPACES = [
  "http://www.w3.org/1999/xhtml",
  "http://www.mozilla.org/newlayout/xml/parsererror.xml",
];

function hasParserError(document: Document): boolean {
  if (document.documentElement.localName === "parsererror") return true;
  return PARSER_ERROR_NAMESPACES.some(
    (namespace) =>
      document.getElementsByTagNameNS(namespace, "parsererror").length > 0,
  );
}

function withinLimits(root: Element): boolean {
  let count = 0;
  const pending: Array<{ element: Element; depth: number }> = [
    { element: root, depth: 1 },
  ];
  for (let item = pending.pop(); item; item = pending.pop()) {
    count += 1;
    if (count > MAX_ELEMENTS || item.depth > MAX_DEPTH) return false;
    for (
      let child = item.element.firstElementChild;
      child;
      child = child.nextElementSibling
    ) {
      pending.push({ element: child, depth: item.depth + 1 });
    }
  }
  return true;
}

/** Parses preflighted text with the native parser and enforces the depth and size limits. */
export function parseXml(text: string): ParseResult {
  let document: Document;
  try {
    document = new DOMParser().parseFromString(text, "application/xml");
  } catch {
    return { ok: false, code: "malformed" };
  }
  if (!document.documentElement || hasParserError(document)) {
    return { ok: false, code: "malformed" };
  }
  if (!withinLimits(document.documentElement)) {
    return { ok: false, code: "limits" };
  }
  return { ok: true, root: document.documentElement };
}
