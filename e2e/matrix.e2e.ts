import { expect, test, type Page } from "@playwright/test";
import { DOCUMENT_TYPES, SCHEMA_VERSION } from "../src/domain";
import { FACTURA_CRC } from "../src/fixtures/facturas";
import {
  CON_DTD,
  TEXTO_CON_MARCADO,
  TEXTO_HTML,
} from "../src/fixtures/invalidos";
import {
  MENSAJE_HACIENDA_ACEPTACION,
  MENSAJE_RECEPTOR_ACEPTACION,
} from "../src/fixtures/mensajes";
import { NOTA_CREDITO, NOTA_DEBITO } from "../src/fixtures/notas";
import {
  EXPORTACION_MERCANCIA,
  FACTURA_COMPRA,
  RECIBO_PAGO,
  TIQUETE,
} from "../src/fixtures/otros-comprobantes";
import { documentHeading, fileInput, xmlFile } from "./helpers";

// The nine formats as files a person would pick, with names that say nothing about their type.
const FORMATS = [
  { kind: "FacturaElectronica", xml: FACTURA_CRC },
  { kind: "NotaDebitoElectronica", xml: NOTA_DEBITO },
  { kind: "NotaCreditoElectronica", xml: NOTA_CREDITO },
  { kind: "TiqueteElectronico", xml: TIQUETE },
  { kind: "FacturaElectronicaCompra", xml: FACTURA_COMPRA },
  { kind: "FacturaElectronicaExportacion", xml: EXPORTACION_MERCANCIA },
  { kind: "ReciboElectronicoPago", xml: RECIBO_PAGO },
  { kind: "MensajeReceptor", xml: MENSAJE_RECEPTOR_ACEPTACION },
  { kind: "MensajeHacienda", xml: MENSAJE_HACIENDA_ACEPTACION },
].map((format, index) => ({
  ...format,
  fileName: `documento-${index + 1}.xml`,
}));

function typeOf(kind: string) {
  const type = DOCUMENT_TYPES.find((item) => item.kind === kind);
  if (!type) throw new Error(`No type for ${kind}`);
  return type;
}

function fileList(page: Page) {
  return page.getByRole("navigation", { name: "Archivos abiertos" });
}

function viewerAlert(page: Page) {
  return page.getByRole("region", { name: "Visor de XML" }).getByRole("alert");
}

test("the nine formats open from files, each with its own title", async ({
  page,
}) => {
  await page.goto("/");
  await fileInput(page).setInputFiles(
    FORMATS.map((format) => xmlFile(format.fileName, format.xml)),
  );
  const list = fileList(page);
  await expect(list.getByRole("button")).toHaveCount(FORMATS.length);

  for (const format of FORMATS) {
    const type = typeOf(format.kind);
    const entry = list.getByRole("button", { name: format.fileName });
    // Every file of the list is labelled with the type read from its XML.
    await expect(entry).toContainText(type.name);
    await entry.click();

    const header = page.locator("article > header");
    await expect(header.getByRole("heading", { level: 2 })).toHaveText(
      type.name,
    );
    await expect(header).toContainText(`XML ${SCHEMA_VERSION}`);
    await expect(header).toContainText(type.description);
    if (type.family === "voucher") {
      await expect(header).toContainText(`Código ${type.code}`);
      await expect(page.locator(".doc-amount dt").first()).toHaveText(
        type.amountLabel,
      );
    } else {
      await expect(header).not.toContainText("Código");
      await expect(page.locator("article table")).toHaveCount(0);
    }
  }
});

test("after clearing everything, the same file can be chosen again", async ({
  page,
}) => {
  await page.goto("/");
  const file = xmlFile("factura.xml", FACTURA_CRC);
  await fileInput(page).setInputFiles([file]);
  await expect(documentHeading(page)).toHaveText("Factura electrónica");

  await page.getByRole("button", { name: "Limpiar todo" }).click();
  await expect(page.locator("article")).toHaveCount(0);
  await expect(fileInput(page)).toHaveValue("");

  await fileInput(page).setInputFiles([file]);
  await expect(documentHeading(page)).toHaveText("Factura electrónica");
  await expect(page.locator(".doc-amount dd").first()).toHaveText(
    /₡12\s170,00/,
  );
});

test("a DTD and an HTML page are rejected, and markup in a value is only text", async ({
  page,
}) => {
  const dialogs: string[] = [];
  page.on("dialog", (dialog) => {
    dialogs.push(dialog.message());
    void dialog.dismiss();
  });
  const requests: string[] = [];
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  page.on("request", (request) => requests.push(request.url()));

  await fileInput(page).setInputFiles([
    xmlFile("con-dtd.xml", CON_DTD),
    xmlFile("pagina.xml", TEXTO_HTML),
    xmlFile("marcado.xml", TEXTO_CON_MARCADO),
  ]);
  await expect(viewerAlert(page)).toContainText("DOCTYPE o ENTITY");
  await expect(page.locator("article")).toHaveCount(0);

  const list = fileList(page);
  await list.getByRole("button", { name: /pagina\.xml/ }).click();
  await expect(viewerAlert(page)).toContainText("Es una página web (HTML)");

  await list.getByRole("button", { name: /marcado\.xml/ }).click();
  const sheet = page.locator("article.doc-sheet");
  await expect(documentHeading(page)).toHaveText("Factura electrónica");
  await expect(sheet).toContainText("<img src=x onerror=alert(1)>");
  await expect(sheet).toContainText("<script>alert('x')</script>");
  await expect(sheet.locator("img, script")).toHaveCount(0);
  await page.waitForLoadState("networkidle");

  expect(dialogs).toEqual([]);
  // The page only asks for its own files: nothing named in the XML is fetched.
  for (const url of requests) {
    expect(url).not.toMatch(/\/x(\?|$)|etc\/hostname|file:/);
  }
});
