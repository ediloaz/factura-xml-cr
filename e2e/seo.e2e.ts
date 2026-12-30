import { expect, test, type Browser, type Page } from "@playwright/test";
import { FAQS } from "../src/components/home/faq";
import { MESSAGE_TYPES, VOUCHER_TYPES } from "../src/domain";
import {
  documentHeading,
  expectNoHorizontalScroll,
  expectNoSeriousViolations,
} from "./helpers";

const SITE_URL = "https://factura.ediloaz.com";

const ROUTES = [
  {
    path: "/",
    title: "Visor de facturas y comprobantes XML 4.4 | Costa Rica",
    h1: "Visor de facturas y comprobantes electrónicos XML de Costa Rica",
    canonical: SITE_URL,
  },
  {
    path: "/como-guardar-factura-xml-en-pdf",
    title: "Cómo guardar una factura XML en PDF | Costa Rica",
    h1: "Cómo guardar una factura XML en PDF",
    canonical: `${SITE_URL}/como-guardar-factura-xml-en-pdf`,
  },
  {
    path: "/privacidad",
    title: "Privacidad | Factura XML CR",
    h1: "Privacidad",
    canonical: `${SITE_URL}/privacidad`,
  },
] as const;

/** A page as a crawler without JavaScript gets it: only the HTML of the static build. */
async function withoutJavaScript(
  browser: Browser,
  path: string,
  check: (page: Page) => Promise<void>,
) {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(path);
  await check(page);
  await context.close();
}

function pngSize(buffer: Buffer) {
  expect(buffer.subarray(1, 4).toString("ascii")).toBe("PNG");
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

for (const route of ROUTES) {
  test(`${route.path} has its title, canonical and H1 in the HTML, without JavaScript`, async ({
    browser,
  }) => {
    await withoutJavaScript(browser, route.path, async (page) => {
      await expect(page).toHaveTitle(route.title);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        route.canonical,
      );
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        "content",
        `${SITE_URL}/opengraph-image`,
      );
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        route.h1,
      );
      await expect(page.getByRole("contentinfo")).toContainText(
        "Independiente del Ministerio de Hacienda.",
      );
    });
  });
}

test("the home HTML carries the seven types, the messages and the FAQ, without JavaScript", async ({
  browser,
}) => {
  await withoutJavaScript(browser, "/", async (page) => {
    for (const type of [...VOUCHER_TYPES, ...MESSAGE_TYPES]) {
      const term = page.locator("dt", { hasText: type.name }).first();
      await expect(term).toBeVisible();
      await expect(page.getByText(type.description)).toBeVisible();
    }
    for (const heading of [
      "Nota de crédito o nota de débito: cuál es cuál",
      "Cómo reconocer un mensaje de Hacienda",
      "Factura internacional: la factura electrónica de exportación",
      "Preguntas frecuentes",
    ]) {
      await expect(
        page.getByRole("heading", { level: 2, name: heading }),
      ).toBeVisible();
    }
    const questions = page
      .getByRole("region", { name: "Preguntas frecuentes" })
      .getByRole("heading", { level: 3 });
    await expect(questions).toHaveText(FAQS.map((faq) => faq.question));
  });
});

test("the guide and the privacy page carry their content, without JavaScript", async ({
  browser,
}) => {
  await withoutJavaScript(
    browser,
    "/como-guardar-factura-xml-en-pdf",
    async (page) => {
      for (const heading of [
        "XML y PDF no son lo mismo",
        "En la computadora",
        "En el celular",
      ]) {
        await expect(
          page.getByRole("heading", { level: 2, name: heading }),
        ).toBeVisible();
      }
      await expect(
        page.getByRole("link", { name: "visor", exact: true }),
      ).toHaveAttribute("href", "/");
    },
  );
  await withoutJavaScript(browser, "/privacidad", async (page) => {
    await expect(
      page.getByRole("heading", {
        level: 2,
        name: "Tus archivos no salen de tu dispositivo",
      }),
    ).toBeVisible();
    await expect(page.getByText("no usa cookies")).toBeVisible();
  });
});

test("the demo shares the canonical of the home", async ({ page }) => {
  await page.goto("/#demo");
  await expect(documentHeading(page)).toHaveText("Factura electrónica");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    SITE_URL,
  );
});

test("the structured data parses and matches the visible page", async ({
  browser,
}) => {
  await withoutJavaScript(browser, "/", async (page) => {
    const scripts = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    const data = scripts.map((script) => JSON.parse(script));

    const app = data.find((item) => item["@type"] === "WebApplication");
    expect(app).toMatchObject({
      url: `${SITE_URL}/`,
      inLanguage: "es-CR",
      isAccessibleForFree: true,
    });
    expect(app.description).toBe(
      await page.locator('meta[name="description"]').getAttribute("content"),
    );

    const faq = data.find((item) => item["@type"] === "FAQPage");
    const section = page.getByRole("region", { name: "Preguntas frecuentes" });
    const visibleQuestions = await section
      .getByRole("heading", { level: 3 })
      .allTextContents();
    expect(faq.mainEntity.map((entry: { name: string }) => entry.name)).toEqual(
      visibleQuestions,
    );
    for (const entry of faq.mainEntity) {
      await expect(section.getByText(entry.acceptedAnswer.text)).toBeVisible();
    }
  });
});

test("the sitemap lists the three routes and robots points to it", async ({
  request,
}) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => match[1],
  );
  expect(urls).toEqual([
    `${SITE_URL}/`,
    `${SITE_URL}/como-guardar-factura-xml-en-pdf`,
    `${SITE_URL}/privacidad`,
  ]);

  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Allow: /");
  expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
});

test("the social image is a 1200 × 630 PNG and the touch icon 180 × 180", async ({
  request,
}) => {
  for (const [path, size] of [
    ["/opengraph-image", { width: 1200, height: 630 }],
    ["/twitter-image", { width: 1200, height: 630 }],
    ["/apple-icon", { width: 180, height: 180 }],
  ] as const) {
    const response = await request.get(path);
    expect(response.headers()["content-type"]).toBe("image/png");
    expect(pngSize(await response.body())).toEqual(size);
  }
});

test("the content pages are accessible and fit a 360 px screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const path of ["/como-guardar-factura-xml-en-pdf", "/privacidad"]) {
    await page.goto(path);
    await expectNoHorizontalScroll(page);
    await expectNoSeriousViolations(page);
  }
});

test("the header link opens the demo from another page", async ({ page }) => {
  await page.goto("/privacidad");
  await page.getByRole("link", { name: "Ver un ejemplo" }).click();
  await expect(page).toHaveURL(/\/#demo$/);
  await expect(documentHeading(page)).toHaveText("Factura electrónica");
});
