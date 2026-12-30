import { expect, test, type Page } from "@playwright/test";
import {
  documentHeading,
  expectNoHorizontalScroll,
  expectNoSeriousViolations,
} from "./helpers";

const VIEWPORT_WIDTHS = [360, 390, 768, 1024, 1440];
const PAGES = [
  "/",
  "/#demo",
  "/como-guardar-factura-xml-en-pdf",
  "/privacidad",
];

async function open(page: Page, path: string) {
  await page.goto(path);
  if (path === "/#demo") {
    await expect(documentHeading(page)).toHaveText("Factura electrónica");
  } else {
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
}

/** Tabs through the whole page and returns every stop that had no visible focus indicator. */
async function stopsWithoutVisibleFocus(page: Page) {
  const missing: string[] = [];
  const stops: string[] = [];
  for (let stop = 0; stop < 120; stop++) {
    await page.keyboard.press("Tab");
    const focused = await page.evaluate(() => {
      const element = document.activeElement;
      if (!element || element === document.body) return undefined;
      const style = getComputedStyle(element);
      const visible =
        style.outlineStyle !== "none" && style.outlineWidth !== "0px";
      const name =
        element.getAttribute("aria-label") ??
        element.textContent?.trim().slice(0, 40) ??
        "";
      return {
        id: `${element.tagName}:${name}:${element.getAttribute("href") ?? ""}`,
        visible,
      };
    });
    // Past the last control the focus leaves the page for a moment; the tour ends back at its first stop.
    if (!focused) continue;
    if (focused.id === stops[0]) break;
    stops.push(focused.id);
    if (!focused.visible) missing.push(focused.id);
  }
  expect(stops.length).toBeGreaterThan(3);
  test.info().annotations.push({
    type: "keyboard stops",
    description: String(stops.length),
  });
  return missing;
}

for (const width of VIEWPORT_WIDTHS) {
  test(`no horizontal scroll at ${width} px on every page`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of PAGES) {
      await open(page, path);
      await expectNoHorizontalScroll(page);
    }
  });
}

test("the demo appears without pushing the page below it", async ({ page }) => {
  // The phone Lighthouse emulates.
  await page.setViewportSize({ width: 412, height: 823 });
  await page.addInitScript(() => {
    const store = globalThis as unknown as { layoutShifts: unknown[] };
    store.layoutShifts = [];
    new PerformanceObserver((entries) => {
      for (const entry of entries.getEntries()) {
        const shift = entry as PerformanceEntry & {
          value: number;
          hadRecentInput: boolean;
          sources: { node?: Node }[];
        };
        if (shift.hadRecentInput) continue;
        store.layoutShifts.push({
          at: shift.startTime,
          value: shift.value,
          nodes: shift.sources.map((source) =>
            source.node instanceof Element
              ? `${source.node.tagName}.${String(source.node.className).slice(0, 30)}`
              : String(source.node?.nodeName),
          ),
        });
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  // Slow scripts, as on a modest phone: the static HTML is painted well before the viewer runs.
  await page.route("**/*.js", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    await route.continue();
  });
  await open(page, "/#demo");
  await expect(page.locator("html")).not.toHaveAttribute("data-demo-boot");
  await page.waitForTimeout(300);
  const shifts = await page.evaluate(
    () =>
      (
        globalThis as unknown as {
          layoutShifts: { at: number; value: number; nodes: string[] }[];
        }
      ).layoutShifts,
  );
  const total = shifts.reduce((sum, shift) => sum + shift.value, 0);
  expect(total, JSON.stringify(shifts)).toBeLessThan(0.05);
  // Nothing had the focus on arrival, so the page stays at the top with its title in view.
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

for (const path of PAGES) {
  test(`${path} has no serious axe violations on a wide screen`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, path);
    await expectNoSeriousViolations(page);
  });

  test(`${path} shows the focus on every stop of the keyboard`, async ({
    page,
  }) => {
    await open(page, path);
    expect(await stopsWithoutVisibleFocus(page)).toEqual([]);
  });
}
