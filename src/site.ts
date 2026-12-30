export const SITE_URL = "https://factura.ediloaz.com";
export const SITE_NAME = "Factura XML CR";
export const REPO_URL = "https://github.com/ediloaz/factura-xml-cr";
export const AUTHOR_NAME = "Edisson López";
export const AUTHOR_URL = "https://ediloaz.com";
export const HACIENDA_SCHEMAS_URL =
  "https://atv.hacienda.go.cr/ATV/ComprobanteElectronico/frmAnexosyEstructuras.aspx";

/** The public routes, in the order the sitemap lists them. */
export const ROUTES = {
  home: "/",
  pdfGuide: "/como-guardar-factura-xml-en-pdf",
  privacy: "/privacidad",
} as const;

/** A plain link to the demo: from the home it is a same-page hash change the viewer listens to. */
export const DEMO_URL = "/#demo";

/**
 * Only the production deployment may be indexed. Vercel sets `VERCEL_ENV` at build time to
 * `preview` or `development` elsewhere; a build outside Vercel behaves like production.
 */
export function isIndexable(env: string | undefined = process.env.VERCEL_ENV) {
  return env === undefined || env === "production";
}
