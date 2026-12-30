import { afterEach, describe, expect, it, vi } from "vitest";

import { MAX_DEPTH } from "./limits";
import { parseXml } from "./parse";

describe("parseXml", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns the root element with its namespace", () => {
    const result = parseXml('<x:A xmlns:x="urn:a"><x:B/></x:A>');
    expect(result.ok && result.root.localName).toBe("A");
    expect(result.ok && result.root.namespaceURI).toBe("urn:a");
  });

  it.each(["<a><b></a>", "texto", "<a></a><b></b>"])(
    "reports %j as malformed",
    (text) => {
      expect(parseXml(text)).toEqual({ ok: false, code: "malformed" });
    },
  );

  it("detects the error element that Chromium inserts inside the tree", () => {
    const text =
      '<a><parsererror xmlns="http://www.w3.org/1999/xhtml">x</parsererror></a>';
    expect(parseXml(text)).toEqual({ ok: false, code: "malformed" });
  });

  it("treats a parser that throws as malformed", () => {
    vi.stubGlobal(
      "DOMParser",
      class {
        parseFromString(): never {
          throw new Error("boom");
        }
      },
    );
    expect(parseXml("<a/>")).toEqual({ ok: false, code: "malformed" });
  });

  it("enforces the depth limit", () => {
    const nested = (levels: number) =>
      `${"<n>".repeat(levels)}${"</n>".repeat(levels)}`;
    expect(parseXml(nested(MAX_DEPTH)).ok).toBe(true);
    expect(parseXml(nested(MAX_DEPTH + 1))).toEqual({
      ok: false,
      code: "limits",
    });
  });

  it("enforces the element limit", () => {
    const text = `<r>${"<i/>".repeat(200_000)}</r>`;
    expect(parseXml(text)).toEqual({ ok: false, code: "limits" });
  });
});
