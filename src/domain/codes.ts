/**
 * Code catalogs of the v4.4 annex, kept as data. Labels follow the official descriptions; a code that
 * is not listed keeps its original value with a neutral label instead of being guessed.
 */
export type CodeCatalog = Readonly<Record<string, string>>;

export interface CodedValue {
  readonly code: string;
  readonly label: string;
  readonly known: boolean;
}

export const UNKNOWN_CODE_LABEL = "Código no reconocido";

export function describeCode(catalog: CodeCatalog, code: string): CodedValue {
  const label = Object.hasOwn(catalog, code) ? catalog[code] : undefined;
  return label === undefined
    ? { code, label: UNKNOWN_CODE_LABEL, known: false }
    : { code, label, known: true };
}

/**
 * Note 3: document type codes of the consecutive number. 05 to 07 belong to the receiver's
 * confirmations, so they never appear among the seven vouchers.
 */
export const CONSECUTIVE_DOCUMENT_TYPES: CodeCatalog = {
  "01": "Factura electrónica",
  "02": "Nota de débito electrónica",
  "03": "Nota de crédito electrónica",
  "04": "Tiquete electrónico",
  "05": "Confirmación de aceptación del comprobante electrónico",
  "06": "Confirmación de aceptación parcial del comprobante electrónico",
  "07": "Confirmación de rechazo del comprobante electrónico",
  "08": "Factura electrónica de compra",
  "09": "Factura electrónica de exportación",
  "10": "Recibo electrónico de pago",
};

/** Note 4. */
export const IDENTIFICATION_TYPES: CodeCatalog = {
  "01": "Cédula física",
  "02": "Cédula jurídica",
  "03": "DIMEX",
  "04": "NITE",
  "05": "Extranjero no domiciliado",
  "06": "No contribuyente",
};

/** Note 10, with codes 19 and 20 added by the 2026 annex update. */
export const REFERENCE_DOCUMENT_TYPES: CodeCatalog = {
  "01": "Factura electrónica",
  "02": "Nota de débito electrónica",
  "03": "Nota de crédito electrónica",
  "04": "Tiquete electrónico",
  "05": "Nota de despacho",
  "06": "Contrato",
  "07": "Procedimiento",
  "08": "Comprobante emitido en contingencia",
  "09": "Devolución de mercadería",
  "10": "Comprobante electrónico rechazado por el Ministerio de Hacienda",
  "11": "Sustituye factura rechazada por el receptor del comprobante",
  "12": "Sustituye factura de exportación",
  "13": "Facturación mes vencido",
  "14": "Comprobante aportado por contribuyente de régimen especial",
  "15": "Sustituye una factura electrónica de compra",
  "16": "Comprobante de proveedor no domiciliado",
  "17": "Nota de crédito a factura electrónica de compra",
  "18": "Nota de débito a factura electrónica de compra",
  "19": "Factura electrónica de exportación",
  "20": "Recibo electrónico de pago",
  "99": "Otros",
};

/** Note 9, with codes 13 to 17 added and code 12 reworded by the 2026 annex update. */
export const REFERENCE_CODES: CodeCatalog = {
  "01": "Anula documento de referencia",
  "02": "Corrige monto",
  "04": "Referencia a otro documento",
  "05": "Sustituye comprobante provisional por contingencia",
  "06": "Devolución de mercancía",
  "07": "Sustituye comprobante electrónico",
  "08": "Factura endosada",
  "09": "Nota de crédito financiera",
  "10": "Nota de débito financiera",
  "11": "Proveedor no domiciliado",
  "12": "Crédito por exoneración posterior a la facturación",
  "13": "Anula documento de referencia por error material",
  "14": "Corrige monto por error material",
  "15": "Sustituye comprobante electrónico por error material",
  "16": "Sustituye comprobante electrónico rechazado",
  "17": "Pago a comprobante electrónico",
  "99": "Otros",
};

/** Note 11: the result a receiver states in `MensajeReceptor/Mensaje`. */
export const RECEIVER_MESSAGE_RESULTS: CodeCatalog = {
  "1": "Aceptación",
  "2": "Aceptación parcial",
  "3": "Rechazo",
};

/** Note 3: type code of the confirmation's own consecutive number, by result. */
export const RECEIVER_MESSAGE_CONSECUTIVE_TYPES: CodeCatalog = {
  "1": "05",
  "2": "06",
  "3": "07",
};

/** `MensajeHacienda/Mensaje`: its schema only allows these two values. */
export const HACIENDA_MESSAGE_STATES: CodeCatalog = {
  "1": "Aceptado",
  "3": "Rechazado",
};

/** Note 18: tax condition a receiver declares when confirming. */
export const TAX_CONDITIONS: CodeCatalog = {
  "01": "Genera crédito IVA",
  "02": "Genera crédito parcial del IVA",
  "03": "Bienes de capital",
  "04": "Gasto corriente no genera crédito",
  "05": "Proporcionalidad",
};

/** Note 5. */
export const SALE_CONDITIONS: CodeCatalog = {
  "01": "Contado",
  "02": "Crédito",
  "03": "Consignación",
  "04": "Apartado",
  "05": "Arrendamiento con opción de compra",
  "06": "Arrendamiento en función financiera",
  "07": "Cobro a favor de un tercero",
  "08": "Servicios prestados al Estado",
  "09": "Pago de servicios prestados al Estado",
  "10": "Venta a crédito en IVA hasta 90 días (artículo 27, LIVA)",
  "11": "Pago de venta a crédito en IVA hasta 90 días (artículo 27, LIVA)",
  "12": "Venta de mercancía no nacionalizada",
  "13": "Venta de bienes usados no contribuyente",
  "14": "Arrendamiento operativo",
  "15": "Arrendamiento financiero",
  "99": "Otros",
};

/** Note 6. */
export const PAYMENT_METHODS: CodeCatalog = {
  "01": "Efectivo",
  "02": "Tarjeta",
  "03": "Cheque",
  "04": "Transferencia o depósito bancario",
  "05": "Recaudado por terceros",
  "06": "SINPE Móvil",
  "07": "Plataforma digital",
  "99": "Otros",
};

/** Note 8. */
export const TAX_CODES: CodeCatalog = {
  "01": "Impuesto al valor agregado",
  "02": "Impuesto selectivo de consumo",
  "03": "Impuesto único a los combustibles",
  "04": "Impuesto específico de bebidas alcohólicas",
  "05": "Impuesto específico sobre las bebidas envasadas sin contenido alcohólico y jabones de tocador",
  "06": "Impuesto a los productos de tabaco",
  "07": "IVA (cálculo especial)",
  "08": "IVA régimen de bienes usados (factor)",
  "12": "Impuesto específico al cemento",
  "99": "Otros",
};

/** Note 8.1. */
export const IVA_RATES: CodeCatalog = {
  "01": "Tarifa 0 % (artículo 32, num. 1, RLIVA)",
  "02": "Tarifa reducida 1 %",
  "03": "Tarifa reducida 2 %",
  "04": "Tarifa reducida 4 %",
  "05": "Transitorio 0 %",
  "06": "Transitorio 4 %",
  "07": "Tarifa transitoria 8 %",
  "08": "Tarifa general 13 %",
  "09": "Tarifa reducida 0,5 %",
  "10": "Tarifa exenta",
  "11": "Tarifa 0 % sin derecho a crédito",
};

/** Note 10.1. */
export const EXEMPTION_DOCUMENT_TYPES: CodeCatalog = {
  "01": "Compras autorizadas por la Dirección General de Tributación",
  "02": "Ventas exentas a diplomáticos",
  "03": "Autorizado por ley especial",
  "04": "Exenciones Dirección General de Hacienda, autorización local genérica",
  "05": "Exenciones Dirección General de Hacienda, transitorio V",
  "06": "Servicios turísticos inscritos ante el ICT",
  "07": "Transitorio XVII (reciclaje y reutilizable)",
  "08": "Exoneración a zona franca",
  "09": "Exoneración de servicios complementarios para la exportación (artículo 11, RLIVA)",
  "10": "Órgano de las corporaciones municipales",
  "11": "Exenciones Dirección General de Hacienda, autorización de impuesto local concreta",
  "99": "Otros",
};

/** Institutions that grant an exemption (`Exoneracion/NombreInstitucion`). */
export const EXEMPTION_INSTITUTIONS: CodeCatalog = {
  "01": "Ministerio de Hacienda",
  "02": "Ministerio de Relaciones Exteriores y Culto",
  "03": "Ministerio de Agricultura y Ganadería",
  "04": "Ministerio de Economía, Industria y Comercio",
  "05": "Cruz Roja Costarricense",
  "06": "Benemérito Cuerpo de Bomberos de Costa Rica",
  "07": "Asociación Obras del Espíritu Santo",
  "08": "Federación Cruzada Nacional de Protección al Anciano (Fecrunapa)",
  "09": "Escuela de Agricultura de la Región Húmeda (EARTH)",
  "10": "Instituto Centroamericano de Administración de Empresas (INCAE)",
  "11": "Junta de Protección Social (JPS)",
  "12": "Autoridad Reguladora de los Servicios Públicos (Aresep)",
  "99": "Otros",
};

/** Other charges (`OtrosCargos/TipoDocumentoOC`). */
export const OTHER_CHARGE_TYPES: CodeCatalog = {
  "01": "Contribución parafiscal",
  "02": "Timbre de la Cruz Roja",
  "03": "Timbre del Benemérito Cuerpo de Bomberos de Costa Rica",
  "04": "Cobro de un tercero",
  "05": "Costos de exportación",
  "06": "Impuesto de servicio 10 %",
  "07": "Timbre de colegios profesionales",
  "08": "Depósitos de garantía",
  "09": "Multas o penalizaciones",
  "10": "Intereses moratorios",
  "99": "Otros cargos",
};

/** Note 20. */
export const DISCOUNT_CODES: CodeCatalog = {
  "01": "Descuento por regalía",
  "02": "Descuento por regalía con IVA cobrado al cliente",
  "03": "Descuento por bonificación",
  "04": "Descuento por volumen",
  "05": "Descuento por temporada (estacional)",
  "06": "Descuento promocional",
  "07": "Descuento comercial",
  "08": "Descuento por frecuencia",
  "09": "Descuento sostenido",
  "99": "Otros descuentos",
};

/** Note 12. */
export const PRODUCT_CODE_TYPES: CodeCatalog = {
  "01": "Código del producto del vendedor",
  "02": "Código del producto del comprador",
  "03": "Código del producto asignado por la industria",
  "04": "Código de uso interno",
  "99": "Otros",
};
