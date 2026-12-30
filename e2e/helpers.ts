import type { Page } from "@playwright/test";

export function xmlFile(name: string, content: string) {
  return { name, mimeType: "text/xml", buffer: Buffer.from(content, "utf8") };
}

export function fileInput(page: Page) {
  return page.locator('input[type="file"]');
}

export function documentHeading(page: Page) {
  return page.getByRole("heading", { level: 2 }).first();
}
