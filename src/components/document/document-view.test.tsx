import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { DOCUMENT_TYPES, readXmlText, SCHEMA_VERSION } from "@/domain";
import { FACTURA_CRC } from "@/fixtures/facturas";
import { DEMO_EXAMPLES } from "@/fixtures/index";
import { LECTURA_PARCIAL, MONTOS_INVALIDOS } from "@/fixtures/invalidos";
import { NOTA_CREDITO } from "@/fixtures/notas";
import { DocumentView } from "./document-view";

function renderXml(xml: string, sample = false) {
  const result = readXmlText(xml);
  if (!result.ok) throw new Error(result.error.title);
  return render(
    <DocumentView
      document={result.document}
      warnings={result.warnings}
      sample={sample}
    />,
  );
}

describe("the mandatory header of each of the nine examples", () => {
  test.each(DEMO_EXAMPLES.map((example) => [example.kind, example] as const))(
    "%s",
    async (kind, example) => {
      const type = DOCUMENT_TYPES.find((item) => item.kind === kind);
      if (!type) throw new Error(`No type for ${kind}`);
      const { container } = renderXml(await example.load());

      const article = container.querySelector("article");
      const header = article?.firstElementChild;
      expect(header?.tagName).toBe("HEADER");
      const view = within(header as HTMLElement);
      expect(
        view.getByRole("heading", { level: 2, name: type.name }),
      ).toBeDefined();
      expect(view.getByText(`XML ${SCHEMA_VERSION}`)).toBeDefined();
      expect(view.getByText(type.description)).toBeDefined();
      if (type.family === "voucher") {
        expect(header?.textContent).toContain(`Código ${type.code}`);
      } else {
        expect(header?.textContent).not.toContain("Código");
        expect(screen.queryByRole("table")).toBeNull();
        expect(screen.queryByRole("heading", { name: "Detalle" })).toBeNull();
      }
    },
  );
});

describe("a credit note", () => {
  test("never shows a generic invoice title and keeps its amount as declared", () => {
    renderXml(NOTA_CREDITO);

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Nota de crédito electrónica",
      }),
    ).toBeDefined();
    expect(
      screen.queryByRole("heading", { name: /^Factura electrónica$/ }),
    ).toBeNull();
    const amount = screen.getAllByText("Monto de la nota de crédito")[0];
    expect(amount?.nextElementSibling?.textContent).not.toContain("-");
    expect(
      screen.getByRole("heading", { name: "Documentos de referencia" }),
    ).toBeDefined();
    expect(
      screen.getByRole("heading", { name: "Motivo del ajuste" }),
    ).toBeDefined();
  });
});

describe("the reading notes", () => {
  test("shows partial-reading warnings and flags amounts that are not decimals", () => {
    renderXml(LECTURA_PARCIAL);
    expect(
      screen.getByRole("region", { name: "Advertencias de la lectura" })
        .textContent,
    ).toContain("Lectura parcial");

    renderXml(MONTOS_INVALIDOS);
    expect(
      screen.getAllByText("(no es un número válido)").length,
    ).toBeGreaterThan(0);
  });

  test("marks the demo examples as fictitious and always shows the fixed notices", async () => {
    const example = DEMO_EXAMPLES[0];
    if (!example) throw new Error("No examples");
    renderXml(await example.load(), true);

    expect(screen.getByText("Ejemplo ficticio")).toBeDefined();
    expect(
      screen.getByText(
        /No verifica la firma digital ni la aceptación de Hacienda/,
      ),
    ).toBeDefined();
    expect(
      screen.getByText(
        "Esta herramienta es independiente del Ministerio de Hacienda.",
      ),
    ).toBeDefined();
  });
});

describe("the voucher layout", () => {
  test("spaces the key into its parts while its text keeps the 50 digits together", () => {
    const result = readXmlText(FACTURA_CRC);
    if (!result.ok || !result.document.key) throw new Error("No key");
    const { container } = renderXml(FACTURA_CRC);

    const key = within(container.querySelector("header") as HTMLElement)
      .getByText(result.document.key.slice(0, 3))
      .closest(".font-mono");
    expect(key?.textContent).toBe(result.document.key);
    expect(key?.querySelectorAll("span")).toHaveLength(6);
  });

  test("gathers the terms of the operation in one strip", () => {
    renderXml(FACTURA_CRC);
    const strip = screen.getByRole("region", { name: "Datos de la operación" });

    for (const label of [
      "Condición de venta",
      "Medio de pago",
      "Moneda",
      "Actividad económica del emisor",
    ]) {
      expect(within(strip).getByText(label)).toBeDefined();
    }
    expect(strip.textContent).toContain("CRC");
  });
});

describe("copying the key", () => {
  afterEach(() => vi.unstubAllGlobals());

  test("copies only when asked and says so", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const result = readXmlText(NOTA_CREDITO);
    if (!result.ok || !result.document.key) throw new Error("No key");
    renderXml(NOTA_CREDITO);
    expect(writeText).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Copiar clave" }));

    expect(await screen.findByText("Clave copiada.")).toBeDefined();
    expect(writeText).toHaveBeenCalledWith(result.document.key);
  });

  test("explains how to copy by hand when the clipboard is unavailable", async () => {
    vi.stubGlobal("navigator", {});
    renderXml(NOTA_CREDITO);

    fireEvent.click(screen.getByRole("button", { name: "Copiar clave" }));

    expect(await screen.findByText(/No se pudo copiar/)).toBeDefined();
  });
});
