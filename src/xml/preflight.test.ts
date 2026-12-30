import { describe, expect, it } from "vitest";

import { MAX_FILE_BYTES } from "./limits";
import { preflightBytes, preflightText } from "./preflight";

const encode = (text: string) => new TextEncoder().encode(text);

describe("preflightBytes", () => {
  it("decodes UTF-8 and drops a byte order mark", () => {
    const bytes = new Uint8Array([0xef, 0xbb, 0xbf, ...encode("<a>á</a>")]);
    expect(preflightBytes(bytes)).toEqual({ ok: true, text: "<a>á</a>" });
  });

  it.each([
    ["empty", new Uint8Array()],
    ["pdf", encode("%PDF-1.4 rest")],
    ["zip", encode("PK\u0003\u0004rest")],
    ["zip", encode("PK\u0005\u0006")],
    ["encoding", new Uint8Array([0x3c, 0x61, 0x3e, 0xf3, 0x3c])],
    ["encoding", new Uint8Array([0xff, 0xfe, 0x3c, 0x00])],
  ])("rejects %s content", (code, bytes) => {
    expect(preflightBytes(bytes)).toEqual({ ok: false, code });
  });

  it("rejects more than 5 MiB before decoding", () => {
    expect(preflightBytes(new Uint8Array(MAX_FILE_BYTES + 1))).toEqual({
      ok: false,
      code: "too-large",
    });
  });
});

describe("preflightText", () => {
  it.each([
    ["dtd", '<!DOCTYPE a [<!ENTITY b "c">]><a>&b;</a>'],
    ["dtd", "<a><!ENTITY b 'c'></a>"],
    ["dtd", "<?xml version='1.0'?>\n<! doctype a SYSTEM 'x'><a/>"],
    ["html", "<!doctype html><html></html>"],
    ["html", "<?xml version='1.0'?><!-- x --><html lang='es'></html>"],
    ["empty", "\uFEFF  \n"],
    ["pdf", "%PDF-1.7"],
  ])("rejects %s text", (code, text) => {
    expect(preflightText(text)).toEqual({ ok: false, code });
  });

  it("keeps an XML whose root merely starts like html", () => {
    expect(preflightText("<htmlish/>")).toEqual({
      ok: true,
      text: "<htmlish/>",
    });
  });

  it("measures the UTF-8 size of long text", () => {
    const multibyte = "á".repeat(MAX_FILE_BYTES / 2 + 1);
    expect(preflightText(multibyte)).toEqual({ ok: false, code: "too-large" });
    const ascii = `<a>${"x".repeat(MAX_FILE_BYTES / 2)}</a>`;
    expect(preflightText(ascii).ok).toBe(true);
  });
});
