import type { MetadataRoute } from "next";
import { ROUTES, SITE_URL } from "@/site";

const PRIORITY: Record<keyof typeof ROUTES, number> = {
  home: 1,
  pdfGuide: 0.7,
  privacy: 0.3,
};

export default function sitemap(): MetadataRoute.Sitemap {
  return (Object.keys(ROUTES) as (keyof typeof ROUTES)[]).map((route) => ({
    url: new URL(ROUTES[route], SITE_URL).toString(),
    changeFrequency: "monthly",
    priority: PRIORITY[route],
  }));
}
