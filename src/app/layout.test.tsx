import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import RootLayout from "./layout";
import Home from "./page";

test("renders the home page inside a Costa Rican Spanish document", () => {
  render(
    <RootLayout>
      <Home />
    </RootLayout>,
    { container: document },
  );

  expect(document.documentElement.lang).toBe("es-CR");
  expect(
    screen.getByRole("heading", { level: 1, name: "Factura XML CR" }),
  ).toBeDefined();
});
