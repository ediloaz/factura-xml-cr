import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { FACTURA_CRC } from "@/fixtures/facturas";
import { MAL_FORMADO } from "@/fixtures/invalidos";
import { MENSAJE_RECEPTOR_ACEPTACION } from "@/fixtures/mensajes";
import { NOTA_CREDITO } from "@/fixtures/notas";
import { Viewer } from "./viewer";

function xmlFile(name: string, content: string) {
  return new File([content], name, { type: "text/xml" });
}

function fileInput() {
  return screen.getByLabelText("Elegir archivos XML") as HTMLInputElement;
}

function documentHeading() {
  return screen.queryByRole("heading", { level: 2 });
}

afterEach(() => {
  window.history.replaceState(null, "", "/");
  vi.restoreAllMocks();
});

describe("a selection of several files", () => {
  test("shows one document at a time and switching leaves nothing of the previous one", async () => {
    render(<Viewer />);
    fireEvent.change(fileInput(), {
      target: {
        files: [
          xmlFile("nota.xml", NOTA_CREDITO),
          xmlFile("factura.xml", FACTURA_CRC),
          xmlFile("mensaje.xml", MENSAJE_RECEPTOR_ACEPTACION),
          xmlFile("roto.xml", MAL_FORMADO),
        ],
      },
    });

    expect(
      await screen.findByRole("heading", {
        level: 2,
        name: "Nota de crédito electrónica",
      }),
    ).toBeDefined();
    const list = screen.getByRole("navigation", { name: "Archivos abiertos" });
    expect(await within(list).findByText("No se pudo abrir")).toBeDefined();
    expect(fileInput().value).toBe("");

    fireEvent.click(within(list).getByRole("button", { name: /factura\.xml/ }));
    expect(
      await screen.findByRole("heading", {
        level: 2,
        name: "Factura electrónica",
      }),
    ).toBeDefined();
    expect(screen.queryByText("Motivo del ajuste")).toBeNull();
    expect(screen.queryByText("Monto de la nota de crédito")).toBeNull();

    fireEvent.click(within(list).getByRole("button", { name: /mensaje\.xml/ }));
    expect(
      await screen.findByRole("heading", {
        level: 2,
        name: "Confirmación del receptor",
      }),
    ).toBeDefined();
    expect(screen.queryByRole("table")).toBeNull();
    expect(screen.queryByText("Moneda: CRC")).toBeNull();

    fireEvent.click(within(list).getByRole("button", { name: /roto\.xml/ }));
    expect((await screen.findByRole("alert")).textContent).toContain(
      "mal formado",
    );
    expect(documentHeading()).toBeNull();

    fireEvent.click(within(list).getByRole("button", { name: /nota\.xml/ }));
    expect(
      await screen.findByRole("heading", {
        level: 2,
        name: "Nota de crédito electrónica",
      }),
    ).toBeDefined();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(
      within(list)
        .getByRole("button", { name: /nota\.xml/ })
        .getAttribute("aria-current"),
    ).toBe("true");
  });

  test("clear all empties everything and the same file can be chosen again", async () => {
    render(<Viewer />);
    const file = xmlFile("factura.xml", FACTURA_CRC);
    fireEvent.change(fileInput(), { target: { files: [file] } });
    await screen.findByRole("heading", {
      level: 2,
      name: "Factura electrónica",
    });
    expect(screen.queryByRole("navigation")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Limpiar todo" }));
    expect(screen.getByRole("button", { name: "Abrir XML" })).toBeDefined();
    expect(documentHeading()).toBeNull();
    expect(fileInput().value).toBe("");

    fireEvent.change(fileInput(), { target: { files: [file] } });
    expect(
      await screen.findByRole("heading", {
        level: 2,
        name: "Factura electrónica",
      }),
    ).toBeDefined();
  });

  test("an empty selection keeps the first screen", () => {
    render(<Viewer />);
    fireEvent.change(fileInput(), { target: { files: [] } });
    expect(screen.getByRole("button", { name: "Abrir XML" })).toBeDefined();
  });
});

describe("the demo", () => {
  test("opens the invoice from #demo and offers the nine examples only there", async () => {
    window.history.replaceState(null, "", "/#demo");
    render(<Viewer />);

    expect(
      await screen.findByRole("heading", {
        level: 2,
        name: "Factura electrónica",
      }),
    ).toBeDefined();
    const picker = screen.getByRole("combobox", { name: "Ejemplo ficticio" });
    expect(within(picker).getAllByRole("option")).toHaveLength(9);
    expect(screen.getAllByText("Ejemplo ficticio").length).toBeGreaterThan(1);

    fireEvent.change(picker, { target: { value: "nota-credito" } });
    expect(
      await screen.findByRole("heading", {
        level: 2,
        name: "Nota de crédito electrónica",
      }),
    ).toBeDefined();

    fireEvent.change(fileInput(), {
      target: { files: [xmlFile("mensaje.xml", MENSAJE_RECEPTOR_ACEPTACION)] },
    });
    expect(
      await screen.findByRole("heading", {
        level: 2,
        name: "Confirmación del receptor",
      }),
    ).toBeDefined();
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(window.location.hash).toBe("");
  });

  test("going back from #demo returns to the first screen", async () => {
    render(<Viewer />);
    window.location.hash = "#demo";
    await screen.findByRole("heading", {
      level: 2,
      name: "Factura electrónica",
    });

    window.history.replaceState(null, "", "/");
    window.dispatchEvent(new HashChangeEvent("hashchange"));

    expect(
      await screen.findByRole("button", { name: "Abrir XML" }),
    ).toBeDefined();
  });
});

describe("printing", () => {
  test("is offered only while the active file is a document", async () => {
    const print = vi.spyOn(window, "print").mockImplementation(() => {});
    render(<Viewer />);
    expect(
      screen.queryByRole("button", { name: "Imprimir o guardar PDF" }),
    ).toBeNull();

    fireEvent.change(fileInput(), {
      target: {
        files: [
          xmlFile("factura.xml", FACTURA_CRC),
          xmlFile("roto.xml", MAL_FORMADO),
        ],
      },
    });
    const button = await screen.findByRole("button", {
      name: "Imprimir o guardar PDF",
    });
    expect(button.getAttribute("aria-describedby")).toBeTruthy();
    expect(screen.getByText("Cómo guardarlo como PDF")).toBeDefined();
    fireEvent.click(button);
    expect(print).toHaveBeenCalledTimes(1);

    const list = screen.getByRole("navigation", { name: "Archivos abiertos" });
    fireEvent.click(within(list).getByRole("button", { name: /roto\.xml/ }));
    await screen.findByRole("alert");
    expect(
      screen.queryByRole("button", { name: "Imprimir o guardar PDF" }),
    ).toBeNull();
    expect(screen.queryByText("Cómo guardarlo como PDF")).toBeNull();
  });
});
