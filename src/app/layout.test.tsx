import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

// `next/font` calls only work inside the Next.js compiler, not in Vitest.
vi.mock("./fonts", () => ({
  plexSans: { variable: "font-plex-sans" },
  plexSansExtended: { variable: "font-plex-sans-extended" },
  plexMono: { variable: "font-plex-mono" },
}));

const { default: RootLayout } = await import("./layout");
const { default: Home } = await import("./page");

test("renders the home page inside a Costa Rican Spanish document", () => {
  render(
    <RootLayout>
      <Home />
    </RootLayout>,
    { container: document },
  );

  expect(document.documentElement.lang).toBe("es-CR");
  expect(
    screen.getByRole("heading", {
      level: 1,
      name: "Visor de facturas y comprobantes electrónicos XML de Costa Rica",
    }),
  ).toBeDefined();
  expect(
    screen.getByText(
      "Tus documentos se procesan en este dispositivo. Los archivos no se envían a ningún servidor.",
    ),
  ).toBeDefined();
  expect(screen.getByRole("button", { name: "Abrir XML" })).toBeDefined();
  expect(
    screen.getByRole("button", { name: "Probar un ejemplo" }),
  ).toBeDefined();
  expect(screen.getByRole("link", { name: "Factura XML CR" })).toBeDefined();
  expect(
    screen
      .getByRole("link", { name: "Saltar al contenido" })
      .getAttribute("href"),
  ).toBe("#contenido");
});
