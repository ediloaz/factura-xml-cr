import localFont from "next/font/local";

// Self-hosted IBM Plex (SIL OFL 1.1, license next to the files), so the build needs no network.

/** Interface and document text. Its figures turn tabular with `tabular-nums`. */
export const plexSans = localFont({
  src: "./fonts/ibm-plex-sans-latin-wght-normal.woff2",
  weight: "100 700",
  style: "normal",
  display: "swap",
  variable: "--font-plex-sans",
  adjustFontFallback: "Arial",
});

/**
 * The extended Latin glyphs of the same face, the colón sign (₡) among them. It goes first in the
 * stack, but its `unicode-range` makes the browser download it only for a page that uses one.
 */
export const plexSansExtended = localFont({
  src: "./fonts/ibm-plex-sans-latin-ext-wght-normal.woff2",
  weight: "100 700",
  style: "normal",
  display: "swap",
  variable: "--font-plex-sans-extended",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-024F, U+0259, U+1E00-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113",
    },
  ],
});

/** Keys, consecutive numbers and codes: long digit runs read better in a monospaced face. */
export const plexMono = localFont({
  src: [
    {
      path: "./fonts/ibm-plex-mono-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/ibm-plex-mono-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
  ],
  display: "swap",
  variable: "--font-plex-mono",
  preload: false,
  adjustFontFallback: false,
});
