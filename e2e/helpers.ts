import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

export function xmlFile(name: string, content: string) {
  return { name, mimeType: "text/xml", buffer: Buffer.from(content, "utf8") };
}

export function fileInput(page: Page) {
  return page.locator('input[type="file"]');
}

export function documentHeading(page: Page) {
  return page.getByRole("heading", { level: 2 }).first();
}

export async function expectNoHorizontalScroll(page: Page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
}

export async function expectNoSeriousViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const serious = violations.filter(
    (violation) =>
      violation.impact === "serious" || violation.impact === "critical",
  );
  expect(serious.map((violation) => violation.id)).toEqual([]);
}
