import {
  consecutive,
  ISSUED_AT,
  ISSUER_ID,
  ISSUER_XML,
  key,
  NAMESPACE_BASE,
  RECEIVER_XML,
  signatureXml,
  XML_DECLARATION,
} from "./shared";

export const FACTURA_NAMESPACE = `${NAMESPACE_BASE}facturaElectronica`;
export const FACTURA_CONSECUTIVE = consecutive("01", 1);
export const FACTURA_KEY = key(FACTURA_CONSECUTIVE);

/**
 * The demo invoice in colones: two units at ₡5 000 with a ₡1 000 discount and 13 % VAT (₡1 170),
 * plus an exempt line of ₡2 000. Sale ₡12 000, net sale ₡11 000, total ₡12 170.
 */
export const FACTURA_CRC = `${XML_DECLARATION}
<FacturaElectronica xmlns="${FACTURA_NAMESPACE}">
  <Clave>${FACTURA_KEY}</Clave>
  <ProveedorSistemas>${ISSUER_ID}</ProveedorSistemas>
  <CodigoActividadEmisor>692000</CodigoActividadEmisor>
  <NumeroConsecutivo>${FACTURA_CONSECUTIVE}</NumeroConsecutivo>
  <FechaEmision>${ISSUED_AT}</FechaEmision>
  ${ISSUER_XML}
  ${RECEIVER_XML}
  <CondicionVenta>01</CondicionVenta>
  <DetalleServicio>
    <LineaDetalle>
      <NumeroLinea>1</NumeroLinea>
      <CodigoCABYS>4321000000100</CodigoCABYS>
      <CodigoComercial>
        <Tipo>01</Tipo>
        <Codigo>HOJA-001</Codigo>
      </CodigoComercial>
      <Cantidad>2.000</Cantidad>
      <UnidadMedida>Unid</UnidadMedida>
      <Detalle>Cuaderno de hojas recicladas</Detalle>
      <PrecioUnitario>5000.00000</PrecioUnitario>
      <MontoTotal>10000.00000</MontoTotal>
      <Descuento>
        <MontoDescuento>1000.00000</MontoDescuento>
        <CodigoDescuento>06</CodigoDescuento>
      </Descuento>
      <SubTotal>9000.00000</SubTotal>
      <BaseImponible>9000.00000</BaseImponible>
      <Impuesto>
        <Codigo>01</Codigo>
        <CodigoTarifaIVA>08</CodigoTarifaIVA>
        <Tarifa>13.00</Tarifa>
        <Monto>1170.00000</Monto>
      </Impuesto>
      <ImpuestoAsumidoEmisorFabrica>0.00000</ImpuestoAsumidoEmisorFabrica>
      <ImpuestoNeto>1170.00000</ImpuestoNeto>
      <MontoTotalLinea>10170.00000</MontoTotalLinea>
    </LineaDetalle>
    <LineaDetalle>
      <NumeroLinea>2</NumeroLinea>
      <CodigoCABYS>8511100000000</CodigoCABYS>
      <Cantidad>1.000</Cantidad>
      <UnidadMedida>Sp</UnidadMedida>
      <Detalle>Taller de lectura de comprobantes</Detalle>
      <PrecioUnitario>2000.00000</PrecioUnitario>
      <MontoTotal>2000.00000</MontoTotal>
      <SubTotal>2000.00000</SubTotal>
      <BaseImponible>2000.00000</BaseImponible>
      <Impuesto>
        <Codigo>01</Codigo>
        <CodigoTarifaIVA>10</CodigoTarifaIVA>
        <Tarifa>0.00</Tarifa>
        <Monto>0.00000</Monto>
      </Impuesto>
      <ImpuestoAsumidoEmisorFabrica>0.00000</ImpuestoAsumidoEmisorFabrica>
      <ImpuestoNeto>0.00000</ImpuestoNeto>
      <MontoTotalLinea>2000.00000</MontoTotalLinea>
    </LineaDetalle>
  </DetalleServicio>
  <ResumenFactura>
    <CodigoTipoMoneda>
      <CodigoMoneda>CRC</CodigoMoneda>
      <TipoCambio>1.00000</TipoCambio>
    </CodigoTipoMoneda>
    <TotalServExentos>2000.00000</TotalServExentos>
    <TotalMercanciasGravadas>10000.00000</TotalMercanciasGravadas>
    <TotalGravado>10000.00000</TotalGravado>
    <TotalExento>2000.00000</TotalExento>
    <TotalVenta>12000.00000</TotalVenta>
    <TotalDescuentos>1000.00000</TotalDescuentos>
    <TotalVentaNeta>11000.00000</TotalVentaNeta>
    <TotalDesgloseImpuesto>
      <Codigo>01</Codigo>
      <CodigoTarifaIVA>08</CodigoTarifaIVA>
      <TotalMontoImpuesto>1170.00000</TotalMontoImpuesto>
    </TotalDesgloseImpuesto>
    <TotalImpuesto>1170.00000</TotalImpuesto>
    <MedioPago>
      <TipoMedioPago>06</TipoMedioPago>
      <TotalMedioPago>12170.00000</TotalMedioPago>
    </MedioPago>
    <TotalComprobante>12170.00000</TotalComprobante>
  </ResumenFactura>
</FacturaElectronica>`;

/** The demo invoice with a XAdES signature that nests voucher-named elements. */
export const FACTURA_FIRMADA = FACTURA_CRC.replace(
  "</FacturaElectronica>",
  `  ${signatureXml(FACTURA_NAMESPACE)}\n</FacturaElectronica>`,
);

/** The demo invoice with every element under an explicit `fe:` prefix instead of a default namespace. */
export const FACTURA_CON_PREFIJO = FACTURA_CRC.replace(
  `xmlns="${FACTURA_NAMESPACE}"`,
  `xmlns:fe="${FACTURA_NAMESPACE}"`,
).replace(/<(\/?)([A-Za-z]\w*)(?=[\s>/])/g, "<$1fe:$2");

const FACTURA_USD_CONSECUTIVE = consecutive("01", 2);
export const FACTURA_USD_KEY = key(FACTURA_USD_CONSECUTIVE);

/**
 * An invoice in dollars for a customer abroad: exchange rate, amounts with five decimals and a
 * commercial code with leading zeros. Still a plain invoice: neither the currency nor the customer
 * makes it an export.
 */
export const FACTURA_USD = `${XML_DECLARATION}
<FacturaElectronica xmlns="${FACTURA_NAMESPACE}">
  <Clave>${FACTURA_USD_KEY}</Clave>
  <ProveedorSistemas>${ISSUER_ID}</ProveedorSistemas>
  <CodigoActividadEmisor>692000</CodigoActividadEmisor>
  <NumeroConsecutivo>${FACTURA_USD_CONSECUTIVE}</NumeroConsecutivo>
  <FechaEmision>2026-12-16T15:45:10-06:00</FechaEmision>
  ${ISSUER_XML}
  <Receptor>
    <Nombre>Lumen Ficticious Trading Ltd.</Nombre>
    <Identificacion>
      <Tipo>05</Tipo>
      <Numero>EXT0004417</Numero>
    </Identificacion>
    <OtrasSenasExtranjero>44 Example Street, Ciudad de Panamá, Panamá</OtrasSenasExtranjero>
    <CorreoElectronico>compras@lumen.ejemplo.test</CorreoElectronico>
  </Receptor>
  <CondicionVenta>12</CondicionVenta>
  <DetalleServicio>
    <LineaDetalle>
      <NumeroLinea>1</NumeroLinea>
      <CodigoCABYS>4321000000200</CodigoCABYS>
      <CodigoComercial>
        <Tipo>04</Tipo>
        <Codigo>0004567</Codigo>
      </CodigoComercial>
      <Cantidad>3.000</Cantidad>
      <UnidadMedida>Unid</UnidadMedida>
      <Detalle>Archivador de cartón reforzado</Detalle>
      <PrecioUnitario>150.12345</PrecioUnitario>
      <MontoTotal>450.37035</MontoTotal>
      <SubTotal>450.37035</SubTotal>
      <BaseImponible>450.37035</BaseImponible>
      <Impuesto>
        <Codigo>01</Codigo>
        <CodigoTarifaIVA>08</CodigoTarifaIVA>
        <Tarifa>13.00</Tarifa>
        <Monto>58.54815</Monto>
      </Impuesto>
      <ImpuestoAsumidoEmisorFabrica>0.00000</ImpuestoAsumidoEmisorFabrica>
      <ImpuestoNeto>58.54815</ImpuestoNeto>
      <MontoTotalLinea>508.91850</MontoTotalLinea>
    </LineaDetalle>
  </DetalleServicio>
  <ResumenFactura>
    <CodigoTipoMoneda>
      <CodigoMoneda>USD</CodigoMoneda>
      <TipoCambio>507.12345</TipoCambio>
    </CodigoTipoMoneda>
    <TotalMercanciasGravadas>450.37035</TotalMercanciasGravadas>
    <TotalGravado>450.37035</TotalGravado>
    <TotalVenta>450.37035</TotalVenta>
    <TotalVentaNeta>450.37035</TotalVentaNeta>
    <TotalDesgloseImpuesto>
      <Codigo>01</Codigo>
      <CodigoTarifaIVA>08</CodigoTarifaIVA>
      <TotalMontoImpuesto>58.54815</TotalMontoImpuesto>
    </TotalDesgloseImpuesto>
    <TotalImpuesto>58.54815</TotalImpuesto>
    <MedioPago>
      <TipoMedioPago>04</TipoMedioPago>
      <TotalMedioPago>508.91850</TotalMedioPago>
    </MedioPago>
    <TotalComprobante>508.91850</TotalComprobante>
  </ResumenFactura>
</FacturaElectronica>`;

const FACTURA_COMPLETA_CONSECUTIVE = consecutive("01", 3);

/**
 * An invoice on credit with two taxes on one line, an exemption on the other, two other charges
 * (one collected for a third party) and two payment methods.
 */
export const FACTURA_COMPLETA = `${XML_DECLARATION}
<FacturaElectronica xmlns="${FACTURA_NAMESPACE}">
  <Clave>${key(FACTURA_COMPLETA_CONSECUTIVE)}</Clave>
  <ProveedorSistemas>${ISSUER_ID}</ProveedorSistemas>
  <CodigoActividadEmisor>692000</CodigoActividadEmisor>
  <CodigoActividadReceptor>471100</CodigoActividadReceptor>
  <NumeroConsecutivo>${FACTURA_COMPLETA_CONSECUTIVE}</NumeroConsecutivo>
  <FechaEmision>2026-12-17T09:05:00-06:00</FechaEmision>
  ${ISSUER_XML}
  ${RECEIVER_XML}
  <CondicionVenta>02</CondicionVenta>
  <PlazoCredito>30</PlazoCredito>
  <DetalleServicio>
    <LineaDetalle>
      <NumeroLinea>1</NumeroLinea>
      <CodigoCABYS>2399000000300</CodigoCABYS>
      <Cantidad>1.000</Cantidad>
      <UnidadMedida>Unid</UnidadMedida>
      <Detalle>Caja de bebidas envasadas de muestra</Detalle>
      <PrecioUnitario>20000.00000</PrecioUnitario>
      <MontoTotal>20000.00000</MontoTotal>
      <SubTotal>20000.00000</SubTotal>
      <BaseImponible>22000.00000</BaseImponible>
      <Impuesto>
        <Codigo>02</Codigo>
        <Tarifa>10.00</Tarifa>
        <Monto>2000.00000</Monto>
      </Impuesto>
      <Impuesto>
        <Codigo>01</Codigo>
        <CodigoTarifaIVA>08</CodigoTarifaIVA>
        <Tarifa>13.00</Tarifa>
        <Monto>2860.00000</Monto>
      </Impuesto>
      <ImpuestoAsumidoEmisorFabrica>0.00000</ImpuestoAsumidoEmisorFabrica>
      <ImpuestoNeto>4860.00000</ImpuestoNeto>
      <MontoTotalLinea>24860.00000</MontoTotalLinea>
    </LineaDetalle>
    <LineaDetalle>
      <NumeroLinea>2</NumeroLinea>
      <CodigoCABYS>4321000000100</CodigoCABYS>
      <Cantidad>2.000</Cantidad>
      <UnidadMedida>Unid</UnidadMedida>
      <Detalle>Resma de papel para institución exonerada</Detalle>
      <PrecioUnitario>7500.00000</PrecioUnitario>
      <MontoTotal>15000.00000</MontoTotal>
      <SubTotal>15000.00000</SubTotal>
      <BaseImponible>15000.00000</BaseImponible>
      <Impuesto>
        <Codigo>01</Codigo>
        <CodigoTarifaIVA>08</CodigoTarifaIVA>
        <Tarifa>13.00</Tarifa>
        <Monto>1950.00000</Monto>
        <Exoneracion>
          <TipoDocumentoEX1>03</TipoDocumentoEX1>
          <NumeroDocumento>AL-00012345-26</NumeroDocumento>
          <Articulo>12</Articulo>
          <NombreInstitucion>01</NombreInstitucion>
          <FechaEmisionEX>2026-01-10T08:00:00-06:00</FechaEmisionEX>
          <TarifaExonerada>13.00</TarifaExonerada>
          <MontoExoneracion>1950.00000</MontoExoneracion>
        </Exoneracion>
      </Impuesto>
      <ImpuestoAsumidoEmisorFabrica>0.00000</ImpuestoAsumidoEmisorFabrica>
      <ImpuestoNeto>0.00000</ImpuestoNeto>
      <MontoTotalLinea>15000.00000</MontoTotalLinea>
    </LineaDetalle>
  </DetalleServicio>
  <OtrosCargos>
    <TipoDocumentoOC>06</TipoDocumentoOC>
    <Detalle>Impuesto de servicio</Detalle>
    <PorcentajeOC>10.00000</PorcentajeOC>
    <MontoCargo>3500.00000</MontoCargo>
  </OtrosCargos>
  <OtrosCargos>
    <TipoDocumentoOC>04</TipoDocumentoOC>
    <IdentificacionTercero>
      <Tipo>02</Tipo>
      <Numero>3101999003</Numero>
    </IdentificacionTercero>
    <NombreTercero>Transportes Ficticios del Sur S.A.</NombreTercero>
    <Detalle>Flete cobrado por cuenta del transportista</Detalle>
    <MontoCargo>1250.00000</MontoCargo>
  </OtrosCargos>
  <ResumenFactura>
    <CodigoTipoMoneda>
      <CodigoMoneda>CRC</CodigoMoneda>
      <TipoCambio>1.00000</TipoCambio>
    </CodigoTipoMoneda>
    <TotalMercanciasGravadas>20000.00000</TotalMercanciasGravadas>
    <TotalMercExonerada>15000.00000</TotalMercExonerada>
    <TotalGravado>20000.00000</TotalGravado>
    <TotalExonerado>15000.00000</TotalExonerado>
    <TotalVenta>35000.00000</TotalVenta>
    <TotalVentaNeta>35000.00000</TotalVentaNeta>
    <TotalDesgloseImpuesto>
      <Codigo>01</Codigo>
      <CodigoTarifaIVA>08</CodigoTarifaIVA>
      <TotalMontoImpuesto>2860.00000</TotalMontoImpuesto>
    </TotalDesgloseImpuesto>
    <TotalDesgloseImpuesto>
      <Codigo>02</Codigo>
      <TotalMontoImpuesto>2000.00000</TotalMontoImpuesto>
    </TotalDesgloseImpuesto>
    <TotalImpuesto>4860.00000</TotalImpuesto>
    <TotalOtrosCargos>4750.00000</TotalOtrosCargos>
    <MedioPago>
      <TipoMedioPago>02</TipoMedioPago>
      <TotalMedioPago>30000.00000</TotalMedioPago>
    </MedioPago>
    <MedioPago>
      <TipoMedioPago>06</TipoMedioPago>
      <TotalMedioPago>14610.00000</TotalMedioPago>
    </MedioPago>
    <TotalComprobante>44610.00000</TotalComprobante>
  </ResumenFactura>
</FacturaElectronica>`;

const FACTURA_MINIMA_CONSECUTIVE = consecutive("01", 4);

/**
 * Only what the schema requires, without optional fields: no phone, trade name, discounts, payment
 * methods or tax breakdown. Its discount total is a declared zero, which is not an absent value.
 */
export const FACTURA_MINIMA = `${XML_DECLARATION}
<FacturaElectronica xmlns="${FACTURA_NAMESPACE}">
  <Clave>${key(FACTURA_MINIMA_CONSECUTIVE)}</Clave>
  <ProveedorSistemas>${ISSUER_ID}</ProveedorSistemas>
  <CodigoActividadEmisor>692000</CodigoActividadEmisor>
  <NumeroConsecutivo>${FACTURA_MINIMA_CONSECUTIVE}</NumeroConsecutivo>
  <FechaEmision>2026-12-18T08:00:00-06:00</FechaEmision>
  <Emisor>
    <Nombre>Comercializadora Ficticia del Valle S.A.</Nombre>
    <Identificacion>
      <Tipo>02</Tipo>
      <Numero>${ISSUER_ID}</Numero>
    </Identificacion>
    <Ubicacion>
      <Provincia>1</Provincia>
      <Canton>01</Canton>
      <Distrito>01</Distrito>
      <OtrasSenas>Oficina central ficticia</OtrasSenas>
    </Ubicacion>
    <CorreoElectronico>facturas@ejemplo.test</CorreoElectronico>
  </Emisor>
  <Receptor>
    <Nombre>María Fernanda Ejemplo Prueba</Nombre>
    <Identificacion>
      <Tipo>01</Tipo>
      <Numero>109990777</Numero>
    </Identificacion>
  </Receptor>
  <CondicionVenta>01</CondicionVenta>
  <DetalleServicio>
    <LineaDetalle>
      <NumeroLinea>1</NumeroLinea>
      <CodigoCABYS>8511100000000</CodigoCABYS>
      <Cantidad>1</Cantidad>
      <UnidadMedida>Sp</UnidadMedida>
      <Detalle>Asesoría breve</Detalle>
      <PrecioUnitario>1000</PrecioUnitario>
      <MontoTotal>1000</MontoTotal>
      <SubTotal>1000</SubTotal>
      <BaseImponible>1000</BaseImponible>
      <Impuesto>
        <Codigo>01</Codigo>
        <CodigoTarifaIVA>08</CodigoTarifaIVA>
        <Tarifa>13</Tarifa>
        <Monto>130</Monto>
      </Impuesto>
      <ImpuestoAsumidoEmisorFabrica>0</ImpuestoAsumidoEmisorFabrica>
      <ImpuestoNeto>130</ImpuestoNeto>
      <MontoTotalLinea>1130</MontoTotalLinea>
    </LineaDetalle>
  </DetalleServicio>
  <ResumenFactura>
    <CodigoTipoMoneda>
      <CodigoMoneda>CRC</CodigoMoneda>
      <TipoCambio>1</TipoCambio>
    </CodigoTipoMoneda>
    <TotalVenta>1000</TotalVenta>
    <TotalDescuentos>0.00000</TotalDescuentos>
    <TotalVentaNeta>1000</TotalVentaNeta>
    <TotalComprobante>1130</TotalComprobante>
  </ResumenFactura>
</FacturaElectronica>`;

const FACTURA_EXTENSA_CONSECUTIVE = consecutive("01", 5);
export const FACTURA_EXTENSA_LINE_COUNT = 64;

// Whole colones that are multiples of ₡100, so 13 % VAT stays exact without decimal arithmetic.
function extensiveLine(number: number) {
  const quantity = (number % 5) + 1;
  const unitPrice = 100 * (10 + number);
  const total = quantity * unitPrice;
  const tax = (total * 13) / 100;
  const detail =
    number % 9 === 0
      ? `Paquete ficticio de carpetas, sobres manila y etiquetas adhesivas para archivo, lote ${number}`
      : `Artículo de papelería ficticio ${number}`;
  return { number, quantity, unitPrice, total, tax, detail };
}

const EXTENSIVE_LINES = Array.from(
  { length: FACTURA_EXTENSA_LINE_COUNT },
  (_, index) => extensiveLine(index + 1),
);

function decimal(value: number): string {
  return `${value}.00000`;
}

/** The detail text of every line of the long invoice, in order. */
export const FACTURA_EXTENSA_DETAILS = EXTENSIVE_LINES.map(
  (line) => line.detail,
);

const EXTENSIVE_SALE = EXTENSIVE_LINES.reduce(
  (sum, line) => sum + line.total,
  0,
);
const EXTENSIVE_TAX = EXTENSIVE_LINES.reduce((sum, line) => sum + line.tax, 0);

/** An invoice with 64 lines, long enough to span several printed pages. */
export const FACTURA_EXTENSA = `${XML_DECLARATION}
<FacturaElectronica xmlns="${FACTURA_NAMESPACE}">
  <Clave>${key(FACTURA_EXTENSA_CONSECUTIVE)}</Clave>
  <ProveedorSistemas>${ISSUER_ID}</ProveedorSistemas>
  <CodigoActividadEmisor>692000</CodigoActividadEmisor>
  <NumeroConsecutivo>${FACTURA_EXTENSA_CONSECUTIVE}</NumeroConsecutivo>
  <FechaEmision>${ISSUED_AT}</FechaEmision>
  ${ISSUER_XML}
  ${RECEIVER_XML}
  <CondicionVenta>01</CondicionVenta>
  <DetalleServicio>${EXTENSIVE_LINES.map(
    (line) => `
    <LineaDetalle>
      <NumeroLinea>${line.number}</NumeroLinea>
      <CodigoCABYS>4321000000100</CodigoCABYS>
      <CodigoComercial>
        <Tipo>01</Tipo>
        <Codigo>PAP-${String(line.number).padStart(3, "0")}</Codigo>
      </CodigoComercial>
      <Cantidad>${line.quantity}.000</Cantidad>
      <UnidadMedida>Unid</UnidadMedida>
      <Detalle>${line.detail}</Detalle>
      <PrecioUnitario>${decimal(line.unitPrice)}</PrecioUnitario>
      <MontoTotal>${decimal(line.total)}</MontoTotal>
      <SubTotal>${decimal(line.total)}</SubTotal>
      <BaseImponible>${decimal(line.total)}</BaseImponible>
      <Impuesto>
        <Codigo>01</Codigo>
        <CodigoTarifaIVA>08</CodigoTarifaIVA>
        <Tarifa>13.00</Tarifa>
        <Monto>${decimal(line.tax)}</Monto>
      </Impuesto>
      <ImpuestoAsumidoEmisorFabrica>0.00000</ImpuestoAsumidoEmisorFabrica>
      <ImpuestoNeto>${decimal(line.tax)}</ImpuestoNeto>
      <MontoTotalLinea>${decimal(line.total + line.tax)}</MontoTotalLinea>
    </LineaDetalle>`,
  ).join("")}
  </DetalleServicio>
  <ResumenFactura>
    <CodigoTipoMoneda>
      <CodigoMoneda>CRC</CodigoMoneda>
      <TipoCambio>1.00000</TipoCambio>
    </CodigoTipoMoneda>
    <TotalMercanciasGravadas>${decimal(EXTENSIVE_SALE)}</TotalMercanciasGravadas>
    <TotalGravado>${decimal(EXTENSIVE_SALE)}</TotalGravado>
    <TotalVenta>${decimal(EXTENSIVE_SALE)}</TotalVenta>
    <TotalVentaNeta>${decimal(EXTENSIVE_SALE)}</TotalVentaNeta>
    <TotalDesgloseImpuesto>
      <Codigo>01</Codigo>
      <CodigoTarifaIVA>08</CodigoTarifaIVA>
      <TotalMontoImpuesto>${decimal(EXTENSIVE_TAX)}</TotalMontoImpuesto>
    </TotalDesgloseImpuesto>
    <TotalImpuesto>${decimal(EXTENSIVE_TAX)}</TotalImpuesto>
    <MedioPago>
      <TipoMedioPago>04</TipoMedioPago>
      <TotalMedioPago>${decimal(EXTENSIVE_SALE + EXTENSIVE_TAX)}</TotalMedioPago>
    </MedioPago>
    <TotalComprobante>${decimal(EXTENSIVE_SALE + EXTENSIVE_TAX)}</TotalComprobante>
  </ResumenFactura>
</FacturaElectronica>`;
