import type { Metadata } from "next";
import { SITE_NAME } from "@/site";

export const SOCIAL_IMAGE_SIZE = { width: 1200, height: 630 };
export const SOCIAL_IMAGE_ALT =
  "Factura XML CR: visor de facturas y comprobantes electrónicos XML 4.4 de Costa Rica";

function socialImage(url: string) {
  return {
    url,
    ...SOCIAL_IMAGE_SIZE,
    alt: SOCIAL_IMAGE_ALT,
    type: "image/png",
  };
}

interface PageSeo {
  /** The full title, exactly as it goes in the tab and the search result. */
  readonly title: string;
  readonly description: string;
  /** The route, which is also its canonical. */
  readonly path: string;
}

/**
 * Title, canonical, Open Graph and Twitter Card of one route. Open Graph and Twitter are set as a
 * whole because a page's object replaces the layout's, the inherited image included: so each page
 * names the `opengraph-image` and `twitter-image` of the root segment, generated at build time.
 */
export function pageMetadata({ title, description, path }: PageSeo): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "es_CR",
      siteName: SITE_NAME,
      url: path,
      title,
      description,
      images: [socialImage("/opengraph-image")],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [socialImage("/twitter-image")],
    },
  };
}
