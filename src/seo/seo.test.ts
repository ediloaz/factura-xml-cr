import { describe, expect, test, vi } from "vitest";
import { metadata as pdfGuide } from "@/app/como-guardar-factura-xml-en-pdf/page";
import { metadata as home } from "@/app/page";
import { metadata as privacy } from "@/app/privacidad/page";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { FAQS } from "@/components/home/faq";
import { isIndexable, SITE_URL } from "@/site";
import { faqPage, webApplication } from "./structured-data";

describe("metadata per route", () => {
  test.each([
    [
      "home",
      home,
      "Visor de facturas y comprobantes XML 4.4 | Costa Rica",
      "/",
    ],
    [
      "PDF guide",
      pdfGuide,
      "Cómo guardar una factura XML en PDF | Costa Rica",
      "/como-guardar-factura-xml-en-pdf",
    ],
    ["privacy", privacy, "Privacidad | Factura XML CR", "/privacidad"],
  ])(
    "%s has its own title, canonical and social card",
    (_, meta, title, path) => {
      expect(meta.title).toEqual({ absolute: title });
      expect(meta.alternates?.canonical).toBe(path);
      expect(meta.description?.length).toBeGreaterThan(80);
      expect(meta.description?.length).toBeLessThanOrEqual(170);
      expect(meta.openGraph).toMatchObject({
        url: path,
        title,
        locale: "es_CR",
      });
      expect(meta.twitter).toMatchObject({
        card: "summary_large_image",
        title,
      });
    },
  );

  test("every route names the 1200 × 630 social image", () => {
    for (const meta of [home, pdfGuide, privacy]) {
      expect(meta.openGraph?.images).toEqual([
        expect.objectContaining({
          url: "/opengraph-image",
          width: 1200,
          height: 630,
        }),
      ]);
    }
  });
});

describe("sitemap", () => {
  test("lists the three public routes with absolute URLs", () => {
    expect(sitemap().map((entry) => entry.url)).toEqual([
      `${SITE_URL}/`,
      `${SITE_URL}/como-guardar-factura-xml-en-pdf`,
      `${SITE_URL}/privacidad`,
    ]);
  });
});

describe("indexing", () => {
  test("only production, or a build outside Vercel, is indexable", () => {
    expect(isIndexable(undefined)).toBe(true);
    expect(isIndexable("production")).toBe(true);
    expect(isIndexable("preview")).toBe(false);
    expect(isIndexable("development")).toBe(false);
  });

  test("robots allows production and points to the sitemap", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: `${SITE_URL}/sitemap.xml`,
    });
    vi.unstubAllEnvs();
  });

  test("robots keeps a preview out entirely", () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(robots()).toEqual({ rules: { userAgent: "*", disallow: "/" } });
    vi.unstubAllEnvs();
  });
});

describe("structured data", () => {
  test("the web application is free, in Costa Rican Spanish", () => {
    expect(webApplication("Descripción")).toMatchObject({
      "@type": "WebApplication",
      url: `${SITE_URL}/`,
      inLanguage: "es-CR",
      isAccessibleForFree: true,
      offers: { price: "0" },
    });
  });

  test("the FAQ page carries exactly the visible questions and answers", () => {
    const data = faqPage(FAQS);
    expect(data.mainEntity).toHaveLength(FAQS.length);
    data.mainEntity.forEach((entry, index) => {
      expect(entry.name).toBe(FAQS[index]!.question);
      expect(entry.acceptedAnswer.text).toBe(FAQS[index]!.answer);
    });
  });
});
