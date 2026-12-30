import { FACTURA_KEY } from "./facturas";
import {
  consecutive,
  ISSUED_AT,
  ISSUER_ID,
  ISSUER_XML,
  key,
  NAMESPACE_BASE,
  RECEIVER_XML,
  XML_DECLARATION,
} from "./shared";

const EXPORT_INVOICE_KEY = key(consecutive("09", 7), ISSUER_ID, "101226");

function singleServiceLine(detail: string): string {
  return `<DetalleServicio>
    <LineaDetalle>
      <NumeroLinea>1</NumeroLinea>
      <CodigoCABYS>8511100000000</CodigoCABYS>
      <Cantidad>1.000</Cantidad>
      <UnidadMedida>Sp</UnidadMedida>
      <Detalle>${detail}</Detalle>
      <PrecioUnitario>1000.00000</PrecioUnitario>
      <MontoTotal>1000.00000</MontoTotal>
      <SubTotal>1000.00000</SubTotal>
      <BaseImponible>1000.00000</BaseImponible>
      <Impuesto>
        <Codigo>01</Codigo>
        <CodigoTarifaIVA>08</CodigoTarifaIVA>
        <Tarifa>13.00</Tarifa>
        <Monto>130.00000</Monto>
      </Impuesto>
      <ImpuestoAsumidoEmisorFabrica>0.00000</ImpuestoAsumidoEmisorFabrica>
      <ImpuestoNeto>130.00000</ImpuestoNeto>
      <MontoTotalLinea>1130.00000</MontoTotalLinea>
    </LineaDetalle>
  </DetalleServicio>
  <ResumenFactura>
    <CodigoTipoMoneda>
      <CodigoMoneda>CRC</CodigoMoneda>
      <TipoCambio>1.00000</TipoCambio>
    </CodigoTipoMoneda>
    <TotalServGravados>1000.00000</TotalServGravados>
    <TotalGravado>1000.00000</TotalGravado>
    <TotalVenta>1000.00000</TotalVenta>
    <TotalVentaNeta>1000.00000</TotalVentaNeta>
    <TotalDesgloseImpuesto>
      <Codigo>01</Codigo>
      <CodigoTarifaIVA>08</CodigoTarifaIVA>
      <TotalMontoImpuesto>130.00000</TotalMontoImpuesto>
    </TotalDesgloseImpuesto>
    <TotalImpuesto>130.00000</TotalImpuesto>
    <TotalComprobante>1130.00000</TotalComprobante>
  </ResumenFactura>`;
}

const NOTA_DEBITO_CONSECUTIVE = consecutive("02", 1);

/** A debit note with two references: the demo invoice and a purchase order coded as "other". */
export const NOTA_DEBITO = `${XML_DECLARATION}
<NotaDebitoElectronica xmlns="${NAMESPACE_BASE}notaDebitoElectronica">
  <Clave>${key(NOTA_DEBITO_CONSECUTIVE)}</Clave>
  <ProveedorSistemas>${ISSUER_ID}</ProveedorSistemas>
  <CodigoActividadEmisor>692000</CodigoActividadEmisor>
  <NumeroConsecutivo>${NOTA_DEBITO_CONSECUTIVE}</NumeroConsecutivo>
  <FechaEmision>${ISSUED_AT}</FechaEmision>
  ${ISSUER_XML}
  ${RECEIVER_XML}
  <CondicionVenta>01</CondicionVenta>
  ${singleServiceLine("Cargo por envío no incluido en la factura")}
  <InformacionReferencia>
    <TipoDocIR>01</TipoDocIR>
    <Numero>${FACTURA_KEY}</Numero>
    <FechaEmisionIR>${ISSUED_AT}</FechaEmisionIR>
    <Codigo>02</Codigo>
    <Razon>Se agrega el envío que no se cobró en la factura</Razon>
  </InformacionReferencia>
  <InformacionReferencia>
    <TipoDocIR>99</TipoDocIR>
    <TipoDocRefOTRO>Orden de compra</TipoDocRefOTRO>
    <Numero>OC-2026-0098</Numero>
    <FechaEmisionIR>2026-12-01T00:00:00-06:00</FechaEmisionIR>
    <Codigo>99</Codigo>
    <CodigoReferenciaOTRO>Condición pactada en la orden</CodigoReferenciaOTRO>
    <Razon>Cargo previsto en la orden de compra</Razon>
  </InformacionReferencia>
</NotaDebitoElectronica>`;

const NOTA_CREDITO_CONSECUTIVE = consecutive("03", 1);

/**
 * A credit note that references an export invoice (reference type 19) and a contract. Its amounts
 * are positive, as written: the viewer never turns them negative.
 */
export const NOTA_CREDITO = `${XML_DECLARATION}
<NotaCreditoElectronica xmlns="${NAMESPACE_BASE}notaCreditoElectronica">
  <Clave>${key(NOTA_CREDITO_CONSECUTIVE)}</Clave>
  <ProveedorSistemas>${ISSUER_ID}</ProveedorSistemas>
  <CodigoActividadEmisor>692000</CodigoActividadEmisor>
  <NumeroConsecutivo>${NOTA_CREDITO_CONSECUTIVE}</NumeroConsecutivo>
  <FechaEmision>${ISSUED_AT}</FechaEmision>
  ${ISSUER_XML}
  ${RECEIVER_XML}
  <CondicionVenta>01</CondicionVenta>
  ${singleServiceLine("Ajuste por servicio facturado de más")}
  <InformacionReferencia>
    <TipoDocIR>19</TipoDocIR>
    <Numero>${EXPORT_INVOICE_KEY}</Numero>
    <FechaEmisionIR>2026-12-10T11:00:00-06:00</FechaEmisionIR>
    <Codigo>14</Codigo>
    <Razon>Corrección del monto de un servicio exportado</Razon>
  </InformacionReferencia>
  <InformacionReferencia>
    <TipoDocIR>06</TipoDocIR>
    <Numero>CT-2026-0042</Numero>
    <FechaEmisionIR>2026-11-02T00:00:00-06:00</FechaEmisionIR>
    <Codigo>04</Codigo>
    <Razon>Tarifa acordada en el contrato de servicios</Razon>
  </InformacionReferencia>
</NotaCreditoElectronica>`;
