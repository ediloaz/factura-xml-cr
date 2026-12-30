import {
  FACTURA_CONSECUTIVE,
  FACTURA_CRC,
  FACTURA_KEY,
  FACTURA_MINIMA,
  FACTURA_NAMESPACE,
} from "./facturas";
import { consecutive, key, NAMESPACE_BASE, XML_DECLARATION } from "./shared";

/** An invoice root whose consecutive (and key) say "credit note" (03). */
const CREDIT_NOTE_CONSECUTIVE = consecutive("03", 9);
export const CONSECUTIVO_INCOMPATIBLE = FACTURA_CRC.replace(
  FACTURA_KEY,
  key(CREDIT_NOTE_CONSECUTIVE),
).replace(
  `<NumeroConsecutivo>${FACTURA_CONSECUTIVE}</NumeroConsecutivo>`,
  `<NumeroConsecutivo>${CREDIT_NOTE_CONSECUTIVE}</NumeroConsecutivo>`,
);

/** An invoice whose key carries another consecutive number of the same type. */
export const CLAVE_DISCORDANTE = FACTURA_CRC.replace(
  FACTURA_KEY,
  key(consecutive("01", 99)),
);

/** An invoice without key nor consecutive number. */
export const SIN_IDENTIFICADORES = FACTURA_CRC.replace(
  /\s*<Clave>\d+<\/Clave>/,
  "",
).replace(/\s*<NumeroConsecutivo>\d+<\/NumeroConsecutivo>/, "");

/** An invoice whose key and consecutive are not 50 and 20 digits. */
export const IDENTIFICADORES_MAL_FORMADOS = FACTURA_CRC.replace(
  FACTURA_KEY,
  "50615122600310199900100",
).replace(FACTURA_CONSECUTIVE, "001-00001-01-1");

/** An invoice without receiver, currency nor total: readable, but partial. */
export const LECTURA_PARCIAL = FACTURA_MINIMA.replace(
  /\s*<Receptor>[\s\S]*?<\/Receptor>/,
  "",
)
  .replace(/\s*<CodigoTipoMoneda>[\s\S]*?<\/CodigoTipoMoneda>/, "")
  .replace(/\s*<TotalComprobante>[\s\S]*?<\/TotalComprobante>/, "");

/** Amounts that are not decimals, and an empty one. */
export const MONTOS_INVALIDOS = FACTURA_MINIMA.replace(
  "<TotalVenta>1000</TotalVenta>",
  "<TotalVenta>mil colones</TotalVenta>",
).replace(
  "<TotalVentaNeta>1000</TotalVentaNeta>",
  "<TotalVentaNeta></TotalVentaNeta>",
);

/** Markup typed inside values (escaped and in CDATA): it must stay plain text. */
export const TEXTO_CON_MARCADO = FACTURA_MINIMA.replace(
  "<Detalle>Asesoría breve</Detalle>",
  "<Detalle>&lt;img src=x onerror=alert(1)&gt; Asesoría</Detalle>",
).replace(
  "<Nombre>María Fernanda Ejemplo Prueba</Nombre>",
  "<Nombre><![CDATA[<script>alert('x')</script> María]]></Nombre>",
);

/** An invoice with a tariff heading, which its schema does not define: it is ignored. */
export const FACTURA_CON_CAMPO_AJENO = FACTURA_MINIMA.replace(
  "<NumeroLinea>1</NumeroLinea>",
  "<NumeroLinea>1</NumeroLinea>\n      <PartidaArancelaria>090111000000</PartidaArancelaria>",
);

export const CON_DTD = `${XML_DECLARATION}
<!DOCTYPE FacturaElectronica [
  <!ENTITY ajeno SYSTEM "file:///etc/hostname">
]>
<FacturaElectronica xmlns="${FACTURA_NAMESPACE}">
  <Clave>&ajeno;</Clave>
</FacturaElectronica>`;

export const CON_ENTITY = `${XML_DECLARATION}
<FacturaElectronica xmlns="${FACTURA_NAMESPACE}"><!ENTITY x "y"></FacturaElectronica>`;

export const TEXTO_HTML = `<!DOCTYPE html>
<html lang="es">
  <head><title>Factura</title></head>
  <body><p>Su factura está adjunta.</p></body>
</html>`;

export const HTML_SIN_DOCTYPE = `<html><body><p>Factura</p></body></html>`;

/** A known root under a namespace that belongs to no Hacienda schema. */
export const NAMESPACE_AJENO = FACTURA_CRC.replace(
  `xmlns="${FACTURA_NAMESPACE}"`,
  'xmlns="urn:ejemplo:otro-pais:factura:1.0"',
);

/** A known root without any namespace. */
export const SIN_NAMESPACE = FACTURA_CRC.replace(
  ` xmlns="${FACTURA_NAMESPACE}"`,
  "",
);

/** An invoice root declared with the credit note's namespace. */
export const NAMESPACE_DE_OTRO_TIPO = FACTURA_CRC.replace(
  `xmlns="${FACTURA_NAMESPACE}"`,
  `xmlns="${NAMESPACE_BASE}notaCreditoElectronica"`,
);

export const VERSION_43 = FACTURA_CRC.replace(
  `xmlns="${FACTURA_NAMESPACE}"`,
  'xmlns="https://cdn.comprobanteselectronicos.go.cr/xml-schemas/v4.3/facturaElectronica"',
);

export const VERSION_42 = FACTURA_CRC.replace(
  `xmlns="${FACTURA_NAMESPACE}"`,
  'xmlns="https://tribunet.hacienda.go.cr/docs/esquemas/2017/v4.2/facturaElectronica"',
);

/** A UBL invoice from another country's scheme. */
export const RAIZ_DESCONOCIDA = `${XML_DECLARATION}
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2">
  <ID>F-0001</ID>
</Invoice>`;

/** An unknown root under a Hacienda namespace of another version. */
export const RAIZ_DESCONOCIDA_V43 = `${XML_DECLARATION}
<FacturaElectronicaMinorista xmlns="https://cdn.comprobanteselectronicos.go.cr/xml-schemas/v4.3/facturaElectronicaMinorista"/>`;

export const VACIO = "";
export const SOLO_ESPACIOS = " \n\t ";

export const MAL_FORMADO = FACTURA_CRC.slice(
  0,
  FACTURA_CRC.indexOf("</ResumenFactura>"),
);

export const TEXTO_PLANO = "Clave: 50615122600310199900100\nTotal: 12170";

/** An invoice nested deeper than any real voucher. */
export const DEMASIADO_PROFUNDO = `<FacturaElectronica xmlns="${FACTURA_NAMESPACE}">${"<Otros>".repeat(40)}${"</Otros>".repeat(40)}</FacturaElectronica>`;

/** Builds an invoice larger than 5 MiB on demand, so no module keeps it in memory. */
export function crearXmlExcesivo(): string {
  const filler = `<!-- ${"x".repeat(1024)} -->\n`;
  return FACTURA_CRC.replace(
    "</FacturaElectronica>",
    `${filler.repeat(5 * 1024 + 1)}</FacturaElectronica>`,
  );
}

function bytes(text: string): Uint8Array {
  return Uint8Array.from(text, (char) => char.charCodeAt(0));
}

export const PDF_BYTES = bytes(
  "%PDF-1.7\n%\u00e2\u00e3\u00cf\u00d3\n1 0 obj\n<<>>\nendobj\n",
);
export const ZIP_BYTES = bytes(
  "PK\u0003\u0004\u0014\u0000\u0000\u0000\u0008\u0000factura.xml",
);

/** "Facturación" written in ISO-8859-1: not valid UTF-8. */
export const LATIN1_BYTES = bytes(
  `${XML_DECLARATION}<FacturaElectronica xmlns="${FACTURA_NAMESPACE}"><Detalle>Facturaci\u00f3n</Detalle></FacturaElectronica>`,
);

/** UTF-8 with a byte order mark in front. */
export function conBom(xml: string): Uint8Array {
  const encoded = new TextEncoder().encode(xml);
  const withBom = new Uint8Array(encoded.length + 3);
  withBom.set([0xef, 0xbb, 0xbf]);
  withBom.set(encoded, 3);
  return withBom;
}
