import { expect, test, type Page, type Request } from "@playwright/test";
import {
  FACTURA_CONSECUTIVE,
  FACTURA_CRC,
  FACTURA_FIRMADA,
  FACTURA_KEY,
} from "../src/fixtures/facturas";
import { CON_DTD, TEXTO_CON_MARCADO } from "../src/fixtures/invalidos";
import { NOTA_CREDITO } from "../src/fixtures/notas";
import { ISSUER_ID, RECEIVER_ID } from "../src/fixtures/shared";
import { documentHeading, fileInput, xmlFile } from "./helpers";

const FILE_NAME = "cliente-reservado-7731.xml";

// Values that only exist in the file: none of them may reach a URL, a header or a request body.
const SENTINELS = [
  "cliente-reservado-7731",
  FACTURA_KEY,
  FACTURA_CONSECUTIVE,
  ISSUER_ID,
  RECEIVER_ID,
  "Comercializadora Ficticia",
  "María Fernanda",
  "Cuaderno de hojas recicladas",
  "12170",
];

function totalAmount(page: Page) {
  return page.locator(".doc-amount dd").first();
}

async function expectNothingStored(page: Page) {
  const stored = await page.evaluate(async () => ({
    local: window.localStorage.length,
    session: window.sessionStorage.length,
    cookies: document.cookie,
    databases: (await window.indexedDB.databases()).length,
    caches: (await window.caches.keys()).length,
  }));
  expect(stored).toEqual({
    local: 0,
    session: 0,
    cookies: "",
    databases: 0,
    caches: 0,
  });
}

/** Everything a request could carry out of the page, decoded so an encoded value is found too. */
async function outgoingText(request: Request) {
  const headers = await request.allHeaders();
  const raw = [
    request.url(),
    ...Object.entries(headers).map(([name, value]) => `${name}: ${value}`),
    request.postData() ?? "",
  ].join("\n");
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    // A body that is not URI-encoded stays as it is.
  }
  return `${raw}\n${decoded}`.toLowerCase();
}

test("a file opens with the network cut after the page loaded", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await context.setOffline(true);

  await fileInput(page).setInputFiles([
    xmlFile(FILE_NAME, FACTURA_CRC),
    xmlFile("nota.xml", NOTA_CREDITO),
  ]);
  await expect(documentHeading(page)).toHaveText("Factura electrónica");
  await expect(totalAmount(page)).toHaveText(/₡12\s170,00/);

  await page
    .getByRole("navigation", { name: "Archivos abiertos" })
    .getByRole("button", { name: /nota\.xml/ })
    .click();
  await expect(documentHeading(page)).toHaveText("Nota de crédito electrónica");
  await expect(
    page.getByRole("button", { name: "Imprimir o guardar PDF" }),
  ).toBeVisible();
  await context.setOffline(false);
});

test("no request carries the file name or a value of the file, and none leaves the site", async ({
  page,
  baseURL,
}) => {
  const requests: Request[] = [];
  page.on("request", (request) => requests.push(request));
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  await fileInput(page).setInputFiles([
    xmlFile(FILE_NAME, FACTURA_CRC),
    // A signature names W3C algorithms and a DTD names a system file: neither may be fetched.
    xmlFile("firmada.xml", FACTURA_FIRMADA),
    xmlFile("con-dtd.xml", CON_DTD),
    xmlFile("marcado.xml", TEXTO_CON_MARCADO),
  ]);
  await expect(totalAmount(page)).toHaveText(/₡12\s170,00/);
  const list = page.getByRole("navigation", { name: "Archivos abiertos" });
  for (const name of [/firmada\.xml/, /con-dtd\.xml/, /marcado\.xml/]) {
    await list.getByRole("button", { name }).click();
    await expect(list.getByRole("button", { name })).toHaveAttribute(
      "aria-current",
      "true",
    );
  }
  await list.getByRole("button", { name: /cliente-reservado/ }).click();
  await expect(totalAmount(page)).toHaveText(/₡12\s170,00/);
  await page.getByRole("button", { name: "Limpiar todo" }).click();
  await page.waitForLoadState("networkidle");

  expect(requests.length).toBeGreaterThan(0);
  const origin = new URL(baseURL ?? "").origin;
  for (const request of requests) {
    expect(new URL(request.url()).origin, request.url()).toBe(origin);
    const text = await outgoingText(request);
    for (const sentinel of SENTINELS) {
      expect(text, `${sentinel} in ${request.url()}`).not.toContain(
        sentinel.toLowerCase(),
      );
    }
  }
  await expectNothingStored(page);
});

test("reloading the page does not bring the document back", async ({
  page,
}) => {
  await page.goto("/");
  await fileInput(page).setInputFiles([xmlFile(FILE_NAME, FACTURA_CRC)]);
  await expect(totalAmount(page)).toHaveText(/₡12\s170,00/);
  expect(page.url()).not.toContain("cliente-reservado");
  await expectNothingStored(page);

  await page.reload();
  await expect(page.getByRole("button", { name: "Abrir XML" })).toBeVisible();
  await expect(page.locator("article.doc-sheet")).toHaveCount(0);
  await expect(page.getByText(FILE_NAME)).toHaveCount(0);
  await expect(page.getByText("Comercializadora Ficticia")).toHaveCount(0);
  await expectNothingStored(page);
});
