import { FACTURA_KEY, FACTURA_USD_KEY } from "./facturas";
import {
  consecutive,
  ISSUER_ID,
  NAMESPACE_BASE,
  RECEIVER_ID,
  XML_DECLARATION,
} from "./shared";

interface Confirmation {
  readonly key: string;
  readonly result: "1" | "2" | "3";
  readonly consecutiveType: string;
  readonly detail?: string;
  readonly total: string;
}

function receiverMessage(confirmation: Confirmation, sequence: number): string {
  const detail = confirmation.detail
    ? `\n  <DetalleMensaje>${confirmation.detail}</DetalleMensaje>`
    : "";
  return `${XML_DECLARATION}
<MensajeReceptor xmlns="${NAMESPACE_BASE}mensajeReceptor">
  <Clave>${confirmation.key}</Clave>
  <NumeroCedulaEmisor>${ISSUER_ID}</NumeroCedulaEmisor>
  <FechaEmisionDoc>2026-12-16T08:10:00-06:00</FechaEmisionDoc>
  <Mensaje>${confirmation.result}</Mensaje>${detail}
  <MontoTotalImpuesto>1170.00000</MontoTotalImpuesto>
  <CodigoActividad>471100</CodigoActividad>
  <CondicionImpuesto>01</CondicionImpuesto>
  <MontoTotalImpuestoAcreditar>1170.00000</MontoTotalImpuestoAcreditar>
  <TotalFactura>${confirmation.total}</TotalFactura>
  <NumeroCedulaReceptor>${RECEIVER_ID}</NumeroCedulaReceptor>
  <NumeroConsecutivoReceptor>${consecutive(confirmation.consecutiveType, sequence)}</NumeroConsecutivoReceptor>
</MensajeReceptor>`;
}

/** The receiver accepts the demo invoice. */
export const MENSAJE_RECEPTOR_ACEPTACION = receiverMessage(
  {
    key: FACTURA_KEY,
    result: "1",
    consecutiveType: "05",
    total: "12170.00000",
  },
  1,
);

export const MENSAJE_RECEPTOR_PARCIAL = receiverMessage(
  {
    key: FACTURA_USD_KEY,
    result: "2",
    consecutiveType: "06",
    detail: "Se acepta en parte: una unidad llegó dañada",
    total: "508.91850",
  },
  1,
);

export const MENSAJE_RECEPTOR_RECHAZO = receiverMessage(
  {
    key: FACTURA_USD_KEY,
    result: "3",
    consecutiveType: "07",
    detail: "Mercadería no recibida",
    total: "508.91850",
  },
  2,
);

/** An acceptance whose own consecutive says "rejection" (07). */
export const MENSAJE_RECEPTOR_CONSECUTIVO_INCOMPATIBLE = receiverMessage(
  {
    key: FACTURA_KEY,
    result: "1",
    consecutiveType: "07",
    total: "12170.00000",
  },
  3,
);

function haciendaMessage(
  state: "1" | "3",
  text: string,
  detail: string,
): string {
  return `${XML_DECLARATION}
<MensajeHacienda xmlns="${NAMESPACE_BASE}mensajeHacienda">
  <Clave>${FACTURA_KEY}</Clave>
  <NombreEmisor>Comercializadora Ficticia del Valle S.A.</NombreEmisor>
  <TipoIdentificacionEmisor>02</TipoIdentificacionEmisor>
  <NumeroCedulaEmisor>${ISSUER_ID}</NumeroCedulaEmisor>
  <NombreReceptor>María Fernanda Ejemplo Prueba</NombreReceptor>
  <TipoIdentificacionReceptor>01</TipoIdentificacionReceptor>
  <NumeroCedulaReceptor>${RECEIVER_ID}</NumeroCedulaReceptor>
  <Mensaje>${state}</Mensaje>
  <EstadoMensaje>${text}</EstadoMensaje>
  <DetalleMensaje>${detail}</DetalleMensaje>
  <MontoTotalImpuesto>1170.00000</MontoTotalImpuesto>
  <TotalFactura>12170.00000</TotalFactura>
</MensajeHacienda>`;
}

export const MENSAJE_HACIENDA_ACEPTACION = haciendaMessage(
  "1",
  "aceptado",
  "Ejemplo ficticio: el comprobante fue aceptado.",
);

export const MENSAJE_HACIENDA_RECHAZO = haciendaMessage(
  "3",
  "rechazado",
  "Ejemplo ficticio: la fecha de emisión no corresponde.",
);
