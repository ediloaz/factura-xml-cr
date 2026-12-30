import { describe, expect, it } from "vitest";

import { parseXml } from "./parse";
import { createReader } from "./reader";

function readerOf(text: string) {
  const parsed = parseXml(text);
  if (!parsed.ok) throw new Error("fixture does not parse");
  return createReader(parsed.root);
}

const DOC = `<R xmlns="urn:r" xmlns:o="urn:other">
  <Nombre>Raíz</Nombre>
  <Emisor><Nombre> Emisora </Nombre><Datos><Nombre>Anidado</Nombre></Datos></Emisor>
  <o:Emisor><Nombre>Ajeno</Nombre></o:Emisor>
  <Item>1</Item>
  <Item><![CDATA[<b>2</b>]]></Item>
  <Mixto>uno<Hijo>dos</Hijo> tres</Mixto>
  <Vacio/>
</R>`;

describe("createReader", () => {
  const reader = readerOf(DOC);

  it("follows direct children only, in the root namespace", () => {
    expect(reader.text("Nombre")).toBe("Raíz");
    expect(reader.text("Emisor", "Nombre")).toBe("Emisora");
    expect(reader.text("Datos")).toBeUndefined();
    expect(reader.text("Emisor", "Datos", "Nombre")).toBe("Anidado");
  });

  it("ignores same-named elements of another namespace", () => {
    expect(reader.all("Emisor")).toHaveLength(1);
  });

  it("lists repeated children in document order and keeps CDATA as text", () => {
    expect(reader.all("Item").map((item) => item.text())).toEqual([
      "1",
      "<b>2</b>",
    ]);
  });

  it("reads only the element's own text", () => {
    expect(reader.text("Mixto")).toBe("uno tres");
  });

  it("tells an empty element from an absent one", () => {
    expect(reader.text("Vacio")).toBe("");
    expect(reader.text("NoExiste")).toBeUndefined();
    expect(reader.at("NoExiste", "Nombre")).toBeUndefined();
    expect(reader.all("NoExiste", "Item")).toEqual([]);
    expect(reader.all()).toEqual([]);
  });
});
