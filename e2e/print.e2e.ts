import { expect, test, type Page } from "@playwright/test";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { DOCUMENT_TYPES, SCHEMA_VERSION } from "../src/domain";
import {
  FACTURA_CRC,
  FACTURA_EXTENSA,
  FACTURA_EXTENSA_DETAILS,
  FACTURA_EXTENSA_LINE_COUNT,
} from "../src/fixtures/facturas";
import {
  CONSECUTIVO_INCOMPATIBLE,
  LECTURA_PARCIAL,
} from "../src/fixtures/invalidos";
import { MENSAJE_RECEPTOR_ACEPTACION } from "../src/fixtures/mensajes";
import { NOTA_CREDITO } from "../src/fixtures/notas";
import { documentHeading, fileInput, xmlFile } from "./helpers";

// The printable width of each paper with the 12 mm side margins of the print style sheet, in CSS px.
const PAPERS = [
  { format: "Letter", printableWidth: Math.floor(((215.9 - 24) * 96) / 25.4) },
  { format: "A4", printableWidth: Math.floor(((210 - 24) * 96) / 25.4) },
] as const;

const FIXED_NOTICES = [
  "Vista informativa generada a partir del XML. No verifica la firma digital ni la aceptación de Hacienda y no sustituye el archivo original.",
  "Esta herramienta es independiente del Ministerio de Hacienda.",
];

// Text of the page around the document: none of it belongs on paper.
const NEVER_PRINTED = [
  "Imprimir o guardar PDF",
  "Cómo guardarlo como PDF",
  "Abrir otro XML",
  "Limpiar todo",
  "Copiar clave",
  "Archivos abiertos",
  "Se muestra uno a la vez",
  "Ver un ejemplo",
  "Visor de facturas y comprobantes electrónicos XML de Costa Rica",
  "Tus documentos se procesan en este dispositivo",
  "Qué comprobantes abre",
  "Preguntas frecuentes",
  "Anexos y Estructuras de Hacienda",
  "Código en GitHub",
  ".xml",
];

const SELECTION = [
  xmlFile("nota.xml", NOTA_CREDITO),
  xmlFile("factura-extensa.xml", FACTURA_EXTENSA),
  xmlFile("mensaje.xml", MENSAJE_RECEPTOR_ACEPTACION),
  xmlFile("factura.xml", FACTURA_CRC),
];

function typeNamed(kind: string) {
  const type = DOCUMENT_TYPES.find((item) => item.kind === kind);
  if (!type) throw new Error(`No type for ${kind}`);
  return type;
}

// Words can land in separate text runs of the PDF, so text is compared without any whitespace.
function compact(text: string): string {
  return text.replace(/\s+/g, "");
}

async function pdfPages(pdf: Buffer): Promise<string[]> {
  const loading = getDocument({ data: new Uint8Array(pdf) });
  const document = await loading.promise;
  const pages: string[] = [];
  for (let number = 1; number <= document.numPages; number++) {
    const page = await document.getPage(number);
    const content = await page.getTextContent();
    pages.push(
      content.items.map((item) => ("str" in item ? item.str : "")).join(" "),
    );
  }
  await loading.destroy();
  return pages;
}

async function printToPdf(page: Page, format: string): Promise<string[]> {
  return pdfPages(await page.pdf({ format, preferCSSPageSize: true }));
}

function expectPrinted(text: string, expected: readonly string[]) {
  const printed = compact(text);
  for (const value of expected) expect(printed).toContain(compact(value));
}

function expectNotPrinted(text: string, unexpected: readonly string[]) {
  const printed = compact(text);
  for (const value of unexpected) expect(printed).not.toContain(compact(value));
}

async function openSelection(page: Page) {
  await page.goto("/");
  await fileInput(page).setInputFiles(SELECTION);
  await expect(documentHeading(page)).toHaveText(
    typeNamed("NotaCreditoElectronica").name,
  );
}

async function activate(page: Page, fileName: string, heading: string) {
  await page
    .getByRole("navigation", { name: "Archivos abiertos" })
    .getByRole("button", { name: fileName })
    .click();
  await expect(documentHeading(page)).toHaveText(heading);
}

// In print media nothing but the sheet keeps a layout box: no control, navigation or list.
async function expectOnlyTheSheet(page: Page) {
  await page.emulateMedia({ media: "print" });
  await expect(
    page.locator(
      "button:visible, select:visible, input:visible, summary:visible, nav:visible, h1:visible, .lines-list:visible",
    ),
  ).toHaveCount(0);
  await expect(page.locator("article.doc-sheet")).toBeVisible();
}

for (const { format, printableWidth } of PAPERS) {
  test.describe(`printed on ${format}`, () => {
    test("a credit note keeps its title, references and notices, and nothing of the page", async ({
      page,
    }) => {
      await openSelection(page);
      await expectOnlyTheSheet(page);
      const type = typeNamed("NotaCreditoElectronica");

      const text = (await printToPdf(page, format)).join(" ");
      expectPrinted(text, [
        type.name,
        `XML ${SCHEMA_VERSION}`,
        type.description,
        "Monto de la nota de crédito",
        "Documentos de referencia",
        "Motivo del ajuste",
        ...FIXED_NOTICES,
      ]);
      expectNotPrinted(text, [
        ...NEVER_PRINTED,
        "Ejemplo ficticio",
        "Cuaderno de hojas recicladas",
        "PAP-001",
      ]);
    });

    test("a long invoice prints every line on several pages, with the table header on each", async ({
      page,
    }) => {
      await openSelection(page);
      await activate(page, "factura-extensa.xml", "Factura electrónica");
      await expectOnlyTheSheet(page);

      const pages = await printToPdf(page, format);
      expect(pages.length).toBeGreaterThan(1);
      const text = pages.join(" ");
      expectPrinted(text, [
        "Factura electrónica",
        `${FACTURA_EXTENSA_LINE_COUNT} líneas`,
        "Total de la factura",
        ...FACTURA_EXTENSA_DETAILS,
        ...FIXED_NOTICES,
      ]);
      expectNotPrinted(text, [...NEVER_PRINTED, "Monto de la nota de crédito"]);
      // Each line carries a unique commercial code: once per line means the table is printed
      // whole and the expandable rows, which repeat it, are not.
      for (let number = 1; number <= FACTURA_EXTENSA_LINE_COUNT; number++) {
        const code = `PAP-${String(number).padStart(3, "0")}`;
        expect(compact(text).split(code).length - 1).toBe(1);
      }
      for (const pageText of pages) {
        if (compact(pageText).includes("PAP-")) {
          expectPrinted(pageText, ["Precio unitario", "Total de la línea"]);
        }
      }
    });

    test("the line table fits the printable width without cutting a column", async ({
      page,
    }) => {
      await page.setViewportSize({ width: printableWidth, height: 1000 });
      await openSelection(page);
      await activate(page, "factura-extensa.xml", "Factura electrónica");
      await expectOnlyTheSheet(page);

      const fit = await page.locator("article.doc-sheet").evaluate((sheet) => {
        const table = sheet.querySelector("table.lines-table");
        if (!table) return undefined;
        const right = sheet.getBoundingClientRect().right;
        const cells = Array.from(table.querySelectorAll("th, td"));
        return {
          tableFits: table.scrollWidth <= sheet.clientWidth,
          cellsInside: cells.every(
            (cell) => cell.getBoundingClientRect().right <= right + 0.5,
          ),
          headerColumns: table.querySelectorAll("thead th").length,
          rows: table.querySelectorAll("tbody tr").length,
        };
      });
      expect(fit).toEqual({
        tableFits: true,
        cellsInside: true,
        headerColumns: 9,
        rows: FACTURA_EXTENSA_LINE_COUNT,
      });
    });

    test("a receiver message prints its own compact view without a line table", async ({
      page,
    }) => {
      await openSelection(page);
      await activate(page, "mensaje.xml", "Confirmación del receptor");
      await expectOnlyTheSheet(page);
      await expect(page.locator("article table")).toHaveCount(0);

      const text = (await printToPdf(page, format)).join(" ");
      expectPrinted(text, [
        "Confirmación del receptor",
        typeNamed("MensajeReceptor").description,
        "Mensaje sobre un comprobante, no un comprobante",
        "Clave del comprobante confirmado",
        ...FIXED_NOTICES,
      ]);
      expectNotPrinted(text, [...NEVER_PRINTED, "Precio unitario"]);
    });
  });
}

test("consistency and partial-reading warnings are printed with the document", async ({
  page,
}) => {
  for (const xml of [CONSECUTIVO_INCOMPATIBLE, LECTURA_PARCIAL]) {
    await page.emulateMedia({ media: "screen" });
    await page.goto("/");
    await fileInput(page).setInputFiles([xmlFile("con-avisos.xml", xml)]);
    await expect(documentHeading(page)).toHaveText("Factura electrónica");
    const warnings = await page
      .getByRole("region", { name: "Advertencias de la lectura" })
      .getByRole("listitem")
      .allTextContents();
    expect(warnings.length).toBeGreaterThan(0);
    await expectOnlyTheSheet(page);

    const text = (await printToPdf(page, "Letter")).join(" ");
    expectPrinted(text, [
      "Revisá antes de usar este documento",
      ...warnings,
      ...FIXED_NOTICES,
    ]);
    expectNotPrinted(text, NEVER_PRINTED);
  }
});

test("the demo prints its fictitious-example notices but not the example picker", async ({
  page,
}) => {
  await page.goto("/#demo");
  await expect(documentHeading(page)).toHaveText("Factura electrónica");
  await expectOnlyTheSheet(page);

  const text = (await printToPdf(page, "A4")).join(" ");
  expectPrinted(text, [
    "Ejemplo ficticio",
    "Ejemplo ficticio: todos los datos son inventados.",
    ...FIXED_NOTICES,
  ]);
  // The picker lists the nine formats; none of the other names may reach the paper.
  expectNotPrinted(text, [...NEVER_PRINTED, "Respuesta de Hacienda"]);
});

test("the print button opens the browser's print dialog for the active document", async ({
  page,
}) => {
  await page.goto("/#demo");
  await expect(documentHeading(page)).toHaveText("Factura electrónica");
  await page.evaluate(() => {
    window.print = () =>
      document.documentElement.setAttribute("data-printed", "");
  });

  await page.getByRole("button", { name: "Imprimir o guardar PDF" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-printed", "");

  await page.getByText("Cómo guardarlo como PDF").click();
  await expect(page.getByText("Guardar como PDF").first()).toBeVisible();
  await expect(page.getByText("Guardar en Archivos")).toBeVisible();
});
