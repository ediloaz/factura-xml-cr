import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/site";
import { SOCIAL_IMAGE_SIZE } from "./page-metadata";

// Image rendering has no CSS variables: these are the theme colors of `globals.css`.
const COLORS = {
  canvas: "#faf6ee",
  paper: "#fffdf9",
  sunken: "#f2ede2",
  line: "#e2dacb",
  ink: "#16233f",
  inkMuted: "#4a5670",
  accent: "#0c5b60",
} as const;

/** The brand mark, the same paths as `src/app/icon.svg`. */
function Mark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <path
        d="M8 3h12.5L27 9.5V27a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"
        fill={COLORS.paper}
        stroke={COLORS.ink}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 3v4.5a2 2 0 0 0 2 2H27"
        fill="none"
        stroke={COLORS.ink}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="m12.5 14.5-3.5 4 3.5 4M20.5 14.5l3.5 4-3.5 4M17.8 13.5l-2.6 10"
        fill="none"
        stroke={COLORS.accent}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Satori reads WOFF, not WOFF2: the static weights it needs ship next to the web fonts.
async function plexSans(weight: 400 | 600) {
  return readFile(
    join(
      process.cwd(),
      `src/app/fonts/ibm-plex-sans-latin-${weight}-normal.woff`,
    ),
  );
}

/** A sketch of the document view: the official name, its code and a few rows of a sheet. */
function Sheet() {
  const rows = [260, 300, 220, 280];
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: 380,
        padding: "36px 36px 40px",
        background: COLORS.paper,
        border: `2px solid ${COLORS.line}`,
        borderRadius: 18,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ fontSize: 30, fontWeight: 600, color: COLORS.ink }}>
          Nota de crédito
        </div>
        <div
          style={{
            padding: "2px 10px",
            borderRadius: 8,
            background: COLORS.sunken,
            fontSize: 22,
            color: COLORS.inkMuted,
          }}
        >
          03
        </div>
      </div>
      <div style={{ marginTop: 6, fontSize: 20, color: COLORS.inkMuted }}>
        XML 4.4
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 16,
          marginTop: 30,
          paddingTop: 26,
          borderTop: `2px solid ${COLORS.line}`,
        }}
      >
        {rows.map((width, index) => (
          <div
            key={index}
            style={{
              width,
              height: 12,
              borderRadius: 6,
              background: COLORS.line,
            }}
          />
        ))}
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 30,
          padding: "16px 18px",
          borderRadius: 10,
          background: COLORS.sunken,
        }}
      >
        <div style={{ fontSize: 20, color: COLORS.inkMuted }}>Monto</div>
        <div
          style={{
            width: 110,
            height: 14,
            borderRadius: 7,
            background: COLORS.accent,
          }}
        />
      </div>
    </div>
  );
}

/** The 1200 × 630 card shared by Open Graph and Twitter, rendered once at build time. */
export async function socialImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        padding: "64px 72px",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 56,
        background: COLORS.canvas,
        fontFamily: "IBM Plex Sans",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Mark size={64} />
          <div style={{ fontSize: 34, fontWeight: 600, color: COLORS.ink }}>
            {SITE_NAME}
          </div>
        </div>
        <div
          style={{
            marginTop: 48,
            fontSize: 62,
            lineHeight: 1.12,
            fontWeight: 600,
            letterSpacing: -1,
            color: COLORS.ink,
          }}
        >
          Visor de facturas y comprobantes XML de Costa Rica
        </div>
        <div
          style={{
            marginTop: 28,
            fontSize: 28,
            lineHeight: 1.35,
            color: COLORS.inkMuted,
          }}
        >
          Comprobantes y mensajes XML 4.4, gratis. El archivo no sale de tu
          navegador.
        </div>
      </div>
      <Sheet />
    </div>,
    {
      ...SOCIAL_IMAGE_SIZE,
      fonts: [
        { name: "IBM Plex Sans", data: await plexSans(400), weight: 400 },
        { name: "IBM Plex Sans", data: await plexSans(600), weight: 600 },
      ],
    },
  );
}

/** The touch icon: the brand mark on the paper color, with room around it. */
export function appleIcon(size: number) {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        alignItems: "center",
        justifyContent: "center",
        background: COLORS.canvas,
      }}
    >
      <Mark size={Math.round(size * 0.72)} />
    </div>,
    { width: size, height: size },
  );
}
