/**
 * The nine examples of the demo, one per format, loaded on demand. `kind` is the root element the
 * example declares; the viewer still detects it from the XML like any other file.
 */
export interface DemoExample {
  readonly id: string;
  readonly kind: string;
  readonly load: () => Promise<string>;
}

export const DEMO_EXAMPLES: readonly DemoExample[] = [
  {
    id: "factura",
    kind: "FacturaElectronica",
    load: () => import("./facturas").then((m) => m.FACTURA_CRC),
  },
  {
    id: "nota-debito",
    kind: "NotaDebitoElectronica",
    load: () => import("./notas").then((m) => m.NOTA_DEBITO),
  },
  {
    id: "nota-credito",
    kind: "NotaCreditoElectronica",
    load: () => import("./notas").then((m) => m.NOTA_CREDITO),
  },
  {
    id: "tiquete",
    kind: "TiqueteElectronico",
    load: () => import("./otros-comprobantes").then((m) => m.TIQUETE),
  },
  {
    id: "factura-compra",
    kind: "FacturaElectronicaCompra",
    load: () => import("./otros-comprobantes").then((m) => m.FACTURA_COMPRA),
  },
  {
    id: "factura-exportacion",
    kind: "FacturaElectronicaExportacion",
    load: () =>
      import("./otros-comprobantes").then((m) => m.EXPORTACION_MERCANCIA),
  },
  {
    id: "recibo-pago",
    kind: "ReciboElectronicoPago",
    load: () => import("./otros-comprobantes").then((m) => m.RECIBO_PAGO),
  },
  {
    id: "mensaje-receptor",
    kind: "MensajeReceptor",
    load: () => import("./mensajes").then((m) => m.MENSAJE_RECEPTOR_ACEPTACION),
  },
  {
    id: "mensaje-hacienda",
    kind: "MensajeHacienda",
    load: () => import("./mensajes").then((m) => m.MENSAJE_HACIENDA_ACEPTACION),
  },
];

export const DEFAULT_DEMO_EXAMPLE_ID = "factura";
