import { FACTURA_KEY } from "./facturas";
import {
  consecutive,
  ISSUED_AT,
  ISSUER_ID,
  ISSUER_XML,
  key,
  NAMESPACE_BASE,
  RECEIVER_ID,
  XML_DECLARATION,
} from "./shared";

const TIQUETE_CONSECUTIVE = consecutive("04", 1);

/** A ticket for the final consumer, without a receiver. */
export const TIQUETE = `${XML_DECLARATION}
<TiqueteElectronico xmlns="${NAMESPACE_BASE}tiqueteElectronico">
  <Clave>${key(TIQUETE_CONSECUTIVE)}</Clave>
  <ProveedorSistemas>${ISSUER_ID}</ProveedorSistemas>
  <CodigoActividadEmisor>692000</CodigoActividadEmisor>
  <NumeroConsecutivo>${TIQUETE_CONSECUTIVE}</NumeroConsecutivo>
  <FechaEmision>2026-12-19T18:20:00-06:00</FechaEmision>
  ${ISSUER_XML}
  <CondicionVenta>01</CondicionVenta>
  <DetalleServicio>
    <LineaDetalle>
      <NumeroLinea>1</NumeroLinea>
      <CodigoCABYS>4321000000100</CodigoCABYS>
      <Cantidad>1.000</Cantidad>
      <UnidadMedida>Unid</UnidadMedida>
      <Detalle>Libreta de bolsillo</Detalle>
      <PrecioUnitario>2500.00000</PrecioUnitario>
      <MontoTotal>2500.00000</MontoTotal>
      <SubTotal>2500.00000</SubTotal>
      <BaseImponible>2500.00000</BaseImponible>
      <Impuesto>
        <Codigo>01</Codigo>
        <CodigoTarifaIVA>08</CodigoTarifaIVA>
        <Tarifa>13.00</Tarifa>
        <Monto>325.00000</Monto>
      </Impuesto>
      <ImpuestoAsumidoEmisorFabrica>0.00000</ImpuestoAsumidoEmisorFabrica>
      <ImpuestoNeto>325.00000</ImpuestoNeto>
      <MontoTotalLinea>2825.00000</MontoTotalLinea>
    </LineaDetalle>
  </DetalleServicio>
  <ResumenFactura>
    <CodigoTipoMoneda>
      <CodigoMoneda>CRC</CodigoMoneda>
      <TipoCambio>1.00000</TipoCambio>
    </CodigoTipoMoneda>
    <TotalMercanciasGravadas>2500.00000</TotalMercanciasGravadas>
    <TotalGravado>2500.00000</TotalGravado>
    <TotalVenta>2500.00000</TotalVenta>
    <TotalVentaNeta>2500.00000</TotalVentaNeta>
    <TotalDesgloseImpuesto>
      <Codigo>01</Codigo>
      <CodigoTarifaIVA>08</CodigoTarifaIVA>
      <TotalMontoImpuesto>325.00000</TotalMontoImpuesto>
    </TotalDesgloseImpuesto>
    <TotalImpuesto>325.00000</TotalImpuesto>
    <MedioPago>
      <TipoMedioPago>01</TipoMedioPago>
      <TotalMedioPago>2825.00000</TotalMedioPago>
    </MedioPago>
    <TotalComprobante>2825.00000</TotalComprobante>
  </ResumenFactura>
</TiqueteElectronico>`;

export const SUPPLIER_ID = "205550111";
const COMPRA_CONSECUTIVE = consecutive("08", 1);

/**
 * A purchase invoice: the issuer node is the supplier (a person in a special regime) and the
 * receiver node is the buyer company that issues the document, backed by the supplier's voucher.
 */
export const FACTURA_COMPRA = `${XML_DECLARATION}
<FacturaElectronicaCompra xmlns="${NAMESPACE_BASE}facturaElectronicaCompra">
  <Clave>${key(COMPRA_CONSECUTIVE)}</Clave>
  <ProveedorSistemas>${ISSUER_ID}</ProveedorSistemas>
  <CodigoActividadReceptor>692000</CodigoActividadReceptor>
  <NumeroConsecutivo>${COMPRA_CONSECUTIVE}</NumeroConsecutivo>
  <FechaEmision>2026-12-20T07:40:00-06:00</FechaEmision>
  <Emisor>
    <Nombre>Juan Carlos Proveedor Ficticio</Nombre>
    <Identificacion>
      <Tipo>01</Tipo>
      <Numero>${SUPPLIER_ID}</Numero>
    </Identificacion>
    <Ubicacion>
      <Provincia>2</Provincia>
      <Canton>01</Canton>
      <Distrito>03</Distrito>
      <OtrasSenas>Finca ficticia, camino a la plaza</OtrasSenas>
    </Ubicacion>
    <CorreoElectronico>juan.proveedor@ejemplo.test</CorreoElectronico>
  </Emisor>
  <Receptor>
    <Nombre>Comercializadora Ficticia del Valle S.A.</Nombre>
    <Identificacion>
      <Tipo>02</Tipo>
      <Numero>${ISSUER_ID}</Numero>
    </Identificacion>
    <CorreoElectronico>compras@ejemplo.test</CorreoElectronico>
  </Receptor>
  <CondicionVenta>01</CondicionVenta>
  <DetalleServicio>
    <LineaDetalle>
      <NumeroLinea>1</NumeroLinea>
      <CodigoCABYS>0111100000100</CodigoCABYS>
      <Cantidad>40.000</Cantidad>
      <UnidadMedida>Kg</UnidadMedida>
      <Detalle>Papel reciclado en pacas</Detalle>
      <PrecioUnitario>300.00000</PrecioUnitario>
      <MontoTotal>12000.00000</MontoTotal>
      <SubTotal>12000.00000</SubTotal>
      <BaseImponible>12000.00000</BaseImponible>
      <Impuesto>
        <Codigo>01</Codigo>
        <CodigoTarifaIVA>04</CodigoTarifaIVA>
        <Tarifa>4.00</Tarifa>
        <Monto>480.00000</Monto>
      </Impuesto>
      <ImpuestoNeto>480.00000</ImpuestoNeto>
      <MontoTotalLinea>12480.00000</MontoTotalLinea>
    </LineaDetalle>
  </DetalleServicio>
  <ResumenFactura>
    <CodigoTipoMoneda>
      <CodigoMoneda>CRC</CodigoMoneda>
      <TipoCambio>1.00000</TipoCambio>
    </CodigoTipoMoneda>
    <TotalMercanciasGravadas>12000.00000</TotalMercanciasGravadas>
    <TotalGravado>12000.00000</TotalGravado>
    <TotalVenta>12000.00000</TotalVenta>
    <TotalVentaNeta>12000.00000</TotalVentaNeta>
    <TotalDesgloseImpuesto>
      <Codigo>01</Codigo>
      <CodigoTarifaIVA>04</CodigoTarifaIVA>
      <TotalMontoImpuesto>480.00000</TotalMontoImpuesto>
    </TotalDesgloseImpuesto>
    <TotalImpuesto>480.00000</TotalImpuesto>
    <MedioPago>
      <TipoMedioPago>04</TipoMedioPago>
      <TotalMedioPago>12480.00000</TotalMedioPago>
    </MedioPago>
    <TotalComprobante>12480.00000</TotalComprobante>
  </ResumenFactura>
  <InformacionReferencia>
    <TipoDocIR>14</TipoDocIR>
    <Numero>RE-000452</Numero>
    <FechaEmisionIR>2026-12-20T07:00:00-06:00</FechaEmisionIR>
    <Codigo>04</Codigo>
    <Razon>Compra respaldada por el comprobante del proveedor en régimen especial</Razon>
  </InformacionReferencia>
</FacturaElectronicaCompra>`;

const FOREIGN_RECEIVER_XML = `<Receptor>
    <Nombre>Northwind Ficticious Imports LLC</Nombre>
    <OtrasSenasExtranjero>1200 Example Avenue, Miami, FL, Estados Unidos</OtrasSenasExtranjero>
    <CorreoElectronico>orders@northwind.ejemplo.test</CorreoElectronico>
  </Receptor>`;

function exportInvoice(
  sequence: number,
  line: string,
  total: string,
  totalsXml: string,
): string {
  const number = consecutive("09", sequence);
  return `${XML_DECLARATION}
<FacturaElectronicaExportacion xmlns="${NAMESPACE_BASE}facturaElectronicaExportacion">
  <Clave>${key(number)}</Clave>
  <ProveedorSistemas>${ISSUER_ID}</ProveedorSistemas>
  <CodigoActividadEmisor>692000</CodigoActividadEmisor>
  <NumeroConsecutivo>${number}</NumeroConsecutivo>
  <FechaEmision>2026-12-21T13:15:00-06:00</FechaEmision>
  ${ISSUER_XML}
  ${FOREIGN_RECEIVER_XML}
  <CondicionVenta>02</CondicionVenta>
  <PlazoCredito>60</PlazoCredito>
  <DetalleServicio>
    ${line}
  </DetalleServicio>
  <ResumenFactura>
    <CodigoTipoMoneda>
      <CodigoMoneda>USD</CodigoMoneda>
      <TipoCambio>507.12345</TipoCambio>
    </CodigoTipoMoneda>
    ${totalsXml}
    <TotalVenta>${total}</TotalVenta>
    <TotalVentaNeta>${total}</TotalVentaNeta>
    <TotalImpuesto>0.00000</TotalImpuesto>
    <TotalComprobante>${total}</TotalComprobante>
  </ResumenFactura>
</FacturaElectronicaExportacion>`;
}

/** Export of goods: every line carries its tariff heading. */
export const EXPORTACION_MERCANCIA = exportInvoice(
  1,
  `<LineaDetalle>
      <NumeroLinea>1</NumeroLinea>
      <PartidaArancelaria>090111000000</PartidaArancelaria>
      <CodigoCABYS>0121100000100</CodigoCABYS>
      <Cantidad>500.000</Cantidad>
      <UnidadMedida>Kg</UnidadMedida>
      <Detalle>Café verde de especialidad (muestra ficticia)</Detalle>
      <PrecioUnitario>6.25000</PrecioUnitario>
      <MontoTotal>3125.00000</MontoTotal>
      <SubTotal>3125.00000</SubTotal>
      <Impuesto>
        <Codigo>01</Codigo>
        <CodigoTarifaIVA>01</CodigoTarifaIVA>
        <Tarifa>0.00</Tarifa>
        <Monto>0.00000</Monto>
      </Impuesto>
      <MontoTotalLinea>3125.00000</MontoTotalLinea>
    </LineaDetalle>`,
  "3125.00000",
  `<TotalMercanciasGravadas>3125.00000</TotalMercanciasGravadas>
    <TotalGravado>3125.00000</TotalGravado>`,
);

/** Export of services: no tariff heading. */
export const EXPORTACION_SERVICIOS = exportInvoice(
  2,
  `<LineaDetalle>
      <NumeroLinea>1</NumeroLinea>
      <CodigoCABYS>8311100000000</CodigoCABYS>
      <Cantidad>12.000</Cantidad>
      <UnidadMedida>h</UnidadMedida>
      <Detalle>Horas de soporte contable remoto</Detalle>
      <PrecioUnitario>45.00000</PrecioUnitario>
      <MontoTotal>540.00000</MontoTotal>
      <SubTotal>540.00000</SubTotal>
      <Impuesto>
        <Codigo>01</Codigo>
        <CodigoTarifaIVA>01</CodigoTarifaIVA>
        <Tarifa>0.00</Tarifa>
        <Monto>0.00000</Monto>
      </Impuesto>
      <MontoTotalLinea>540.00000</MontoTotalLinea>
    </LineaDetalle>`,
  "540.00000",
  `<TotalServGravados>540.00000</TotalServGravados>
    <TotalGravado>540.00000</TotalGravado>`,
);

const RECIBO_CONSECUTIVE = consecutive("10", 1);

/** A payment receipt for the second of three instalments of an invoice on credit. */
export const RECIBO_PAGO = `${XML_DECLARATION}
<ReciboElectronicoPago xmlns="${NAMESPACE_BASE}reciboElectronicoPago">
  <Clave>${key(RECIBO_CONSECUTIVE)}</Clave>
  <ProveedorSistemas>${ISSUER_ID}</ProveedorSistemas>
  <NumeroConsecutivo>${RECIBO_CONSECUTIVE}</NumeroConsecutivo>
  <FechaEmision>2026-12-22T10:00:00-06:00</FechaEmision>
  <Emisor>
    <Nombre>Comercializadora Ficticia del Valle S.A.</Nombre>
    <Identificacion>
      <Tipo>02</Tipo>
      <Numero>${ISSUER_ID}</Numero>
    </Identificacion>
    <CorreoElectronico>cobros@ejemplo.test</CorreoElectronico>
  </Emisor>
  <Receptor>
    <Nombre>María Fernanda Ejemplo Prueba</Nombre>
    <Identificacion>
      <Tipo>01</Tipo>
      <Numero>${RECEIVER_ID}</Numero>
    </Identificacion>
  </Receptor>
  <CondicionVenta>11</CondicionVenta>
  <DetalleServicio>
    <LineaDetalle>
      <NumeroLinea>1</NumeroLinea>
      <Detalle>Abono de la cuota 2 de 3</Detalle>
      <MontoTotal>50000.00000</MontoTotal>
      <SubTotal>50000.00000</SubTotal>
      <Impuesto>
        <Codigo>01</Codigo>
        <CodigoTarifaIVA>08</CodigoTarifaIVA>
        <Tarifa>13.00</Tarifa>
        <Monto>6500.00000</Monto>
      </Impuesto>
      <ImpuestoNeto>6500.00000</ImpuestoNeto>
      <MontoTotalLinea>56500.00000</MontoTotalLinea>
    </LineaDetalle>
  </DetalleServicio>
  <ResumenFactura>
    <CodigoTipoMoneda>
      <CodigoMoneda>CRC</CodigoMoneda>
      <TipoCambio>1.00000</TipoCambio>
    </CodigoTipoMoneda>
    <TotalVenta>50000.00000</TotalVenta>
    <TotalVentaNeta>50000.00000</TotalVentaNeta>
    <TotalDesgloseImpuesto>
      <Codigo>01</Codigo>
      <CodigoTarifaIVA>08</CodigoTarifaIVA>
      <TotalMontoImpuesto>6500.00000</TotalMontoImpuesto>
    </TotalDesgloseImpuesto>
    <TotalImpuesto>6500.00000</TotalImpuesto>
    <MedioPago>
      <TipoMedioPago>04</TipoMedioPago>
      <TotalMedioPago>56500.00000</TotalMedioPago>
    </MedioPago>
    <TotalComprobante>56500.00000</TotalComprobante>
  </ResumenFactura>
  <InformacionReferencia>
    <TipoDocIR>01</TipoDocIR>
    <Numero>${FACTURA_KEY}</Numero>
    <FechaEmisionIR>${ISSUED_AT}</FechaEmisionIR>
    <Codigo>17</Codigo>
    <Razon>Pago de la cuota 2 de 3</Razon>
  </InformacionReferencia>
</ReciboElectronicoPago>`;
