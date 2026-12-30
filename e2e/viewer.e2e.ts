import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { DOCUMENT_TYPES, SCHEMA_VERSION } from "../src/domain";
import { FACTURA_CRC } from "../src/fixtures/facturas";
import { DEMO_EXAMPLES } from "../src/fixtures/index";
import { MAL_FORMADO, PDF_BYTES } from "../src/fixtures/invalidos";
import { MENSAJE_RECEPTOR_ACEPTACION } from "../src/fixtures/mensajes";
import { NOTA_CREDITO } from "../src/fixtures/notas";

const VIEWPORT_WIDTHS = [360, 390, 768, 1024, 1440];

function xmlFile(name: string, content: string) {
  return { name, mimeType: "text/xml", buffer: Buffer.from(content, "utf8") };
}

function fileInput(page: Page) {
  return page.locator('input[type="file"]');
}

function documentHeading(page: Page) {
  return page.getByRole("heading", { level: 2 }).first();
}

// Next.js keeps its own empty route announcer with the alert role, so the viewer's is scoped.
function viewerAlert(page: Page) {
  return page.getByRole("region", { name: "Visor de XML" }).getByRole("alert");
}

async function expectNoHorizontalScroll(page: Page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
}

async function expectNoSeriousViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const serious = violations.filter(
    (violation) =>
      violation.impact === "serious" || violation.impact === "critical",
  );
  expect(serious.map((violation) => violation.id)).toEqual([]);
}

test("the demo opens the fictitious invoice in colones with its total", async ({
  page,
}) => {
  await page.goto("/#demo");

  await expect(documentHeading(page)).toHaveText("Factura electrónica");
  const amount = page.locator(".doc-amount dd").first();
  await expect(amount).toHaveText(/₡12\s170,00/);
  await expect(page.getByText("Ejemplo ficticio").first()).toBeVisible();
});

test("each of the nine examples starts with its own mandatory header", async ({
  page,
}) => {
  await page.goto("/#demo");
  const picker = page.getByRole("combobox", { name: "Ejemplo ficticio" });
  await expect(picker.locator("option")).toHaveCount(9);

  for (const example of DEMO_EXAMPLES) {
    const type = DOCUMENT_TYPES.find((item) => item.kind === example.kind);
    if (!type) throw new Error(`No type for ${example.kind}`);
    await picker.selectOption(example.id);

    const header = page.locator("article > header");
    await expect(header.getByRole("heading", { level: 2 })).toHaveText(
      type.name,
    );
    await expect(header).toContainText(`XML ${SCHEMA_VERSION}`);
    await expect(header).toContainText(type.description);
    expect(
      await page
        .locator("article")
        .evaluate((article) => article.firstElementChild?.tagName),
    ).toBe("HEADER");
    if (type.family === "voucher") {
      await expect(header).toContainText(`Código ${type.code}`);
    } else {
      await expect(page.locator("article table")).toHaveCount(0);
      await expect(page.locator("article .lines-list")).toHaveCount(0);
    }
  }
});

test("switching inside one selection leaves nothing of the previous document", async ({
  page,
}) => {
  await page.goto("/");
  await fileInput(page).setInputFiles([
    xmlFile("nota.xml", NOTA_CREDITO),
    xmlFile("factura.xml", FACTURA_CRC),
    xmlFile("mensaje.xml", MENSAJE_RECEPTOR_ACEPTACION),
    xmlFile("roto.xml", MAL_FORMADO),
    {
      name: "factura.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(PDF_BYTES),
    },
  ]);
  const list = page.getByRole("navigation", { name: "Archivos abiertos" });

  await expect(documentHeading(page)).toHaveText("Nota de crédito electrónica");
  await expect(page.getByText("Motivo del ajuste")).toBeVisible();

  await list.getByRole("button", { name: /factura\.xml/ }).click();
  await expect(documentHeading(page)).toHaveText("Factura electrónica");
  await expect(page.getByText("Motivo del ajuste")).toHaveCount(0);

  await list.getByRole("button", { name: /mensaje\.xml/ }).click();
  await expect(documentHeading(page)).toHaveText("Confirmación del receptor");
  await expect(page.locator("article table")).toHaveCount(0);
  await expect(page.getByText("Total de la factura").first()).toBeVisible();
  await expect(page.getByText("Moneda: CRC")).toHaveCount(0);

  await list.getByRole("button", { name: /roto\.xml/ }).click();
  await expect(viewerAlert(page)).toContainText("mal formado");
  await expect(page.locator("article")).toHaveCount(0);

  await list.getByRole("button", { name: /factura\.pdf/ }).click();
  await expect(viewerAlert(page)).toContainText("Es un PDF");

  await list.getByRole("button", { name: /nota\.xml/ }).click();
  await expect(documentHeading(page)).toHaveText("Nota de crédito electrónica");
  await expect(viewerAlert(page)).toHaveCount(0);

  await page.getByRole("button", { name: "Limpiar todo" }).click();
  await expect(page.getByRole("button", { name: "Abrir XML" })).toBeFocused();
  await expect(list).toHaveCount(0);
});

test("no horizontal scroll from 360 to 1440 px, with and without a document", async ({
  page,
}) => {
  for (const width of VIEWPORT_WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expectNoHorizontalScroll(page);
    await page.goto("/#demo");
    await expect(documentHeading(page)).toBeVisible();
    for (const id of [
      "factura-exportacion",
      "nota-credito",
      "mensaje-hacienda",
    ]) {
      await page
        .getByRole("combobox", { name: "Ejemplo ficticio" })
        .selectOption(id);
      await expectNoHorizontalScroll(page);
    }
    // With several files the list takes a column, so the detail has less room.
    await fileInput(page).setInputFiles([
      xmlFile(
        "una-factura-con-un-nombre-de-archivo-muy-largo-2026.xml",
        FACTURA_CRC,
      ),
      xmlFile("nota.xml", NOTA_CREDITO),
    ]);
    await expect(documentHeading(page)).toHaveText("Factura electrónica");
    await expectNoHorizontalScroll(page);
  }
});

test("the keyboard reaches every control with a visible focus", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Saltar al contenido" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Factura XML CR" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Ver un ejemplo" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  const open = page.getByRole("button", { name: "Abrir XML" });
  await expect(open).toBeFocused();
  expect(
    await open.evaluate((element) => getComputedStyle(element).outlineStyle),
  ).toBe("solid");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Probar un ejemplo" }),
  ).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(documentHeading(page)).toHaveText("Factura electrónica");
  await expect(page).toHaveURL(/#demo$/);

  // The expandable lines open with the keyboard on narrow screens.
  await page.setViewportSize({ width: 390, height: 900 });
  const firstLine = page.locator(".lines-list summary").first();
  await firstLine.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".lines-list details").first()).toHaveAttribute(
    "open",
    "",
  );
});

test("axe finds no serious violations on the home page or with a document open", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Abrir XML" })).toBeVisible();
  await expectNoSeriousViolations(page);

  await page.goto("/#demo");
  await expect(documentHeading(page)).toHaveText("Factura electrónica");
  await expectNoSeriousViolations(page);

  await page
    .getByRole("combobox", { name: "Ejemplo ficticio" })
    .selectOption("mensaje-hacienda");
  await expect(documentHeading(page)).toHaveText("Respuesta de Hacienda");
  await expectNoSeriousViolations(page);

  await fileInput(page).setInputFiles([
    xmlFile("nota.xml", NOTA_CREDITO),
    xmlFile("roto.xml", MAL_FORMADO),
  ]);
  await page
    .getByRole("navigation", { name: "Archivos abiertos" })
    .getByRole("button", { name: /roto\.xml/ })
    .click();
  await expect(viewerAlert(page)).toBeVisible();
  await expectNoSeriousViolations(page);
});
