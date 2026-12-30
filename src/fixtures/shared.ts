/**
 * Building blocks of the synthetic examples. Every name, ID, key and amount is invented: the IDs and
 * keys only follow the official structure so the viewer can read them.
 */
export const NAMESPACE_BASE =
  "https://cdn.comprobanteselectronicos.go.cr/xml-schemas/v4.4/";

export const XML_DECLARATION = '<?xml version="1.0" encoding="utf-8"?>';

export const ISSUER_ID = "3101999001";
export const RECEIVER_ID = "109990777";
export const ISSUED_AT = "2026-12-15T10:30:00-06:00";

const SITUATION_NORMAL = "1";
const SECURITY_CODE = "20261215";

/** 20 digits: branch (3), terminal (5), document type (2) and sequence (10). */
export function consecutive(type: string, sequence: number): string {
  return `00100001${type}${String(sequence).padStart(10, "0")}`;
}

/** 50 digits: country, date (ddmmyy), issuer ID (12), consecutive (20), situation (1) and security code (8). */
export function key(
  consecutiveNumber: string,
  issuerId: string = ISSUER_ID,
  date = "151226",
): string {
  return `506${date}${issuerId.padStart(12, "0")}${consecutiveNumber}${SITUATION_NORMAL}${SECURITY_CODE}`;
}

export const ISSUER_XML = `<Emisor>
    <Nombre>Comercializadora Ficticia del Valle S.A.</Nombre>
    <Identificacion>
      <Tipo>02</Tipo>
      <Numero>${ISSUER_ID}</Numero>
    </Identificacion>
    <NombreComercial>Hoja Clara Demo</NombreComercial>
    <Ubicacion>
      <Provincia>1</Provincia>
      <Canton>01</Canton>
      <Distrito>01</Distrito>
      <Barrio>Barrio Ejemplo</Barrio>
      <OtrasSenas>200 metros al norte del parque ficticio</OtrasSenas>
    </Ubicacion>
    <Telefono>
      <CodigoPais>506</CodigoPais>
      <NumTelefono>22220000</NumTelefono>
    </Telefono>
    <CorreoElectronico>facturas@ejemplo.test</CorreoElectronico>
  </Emisor>`;

export const RECEIVER_XML = `<Receptor>
    <Nombre>María Fernanda Ejemplo Prueba</Nombre>
    <Identificacion>
      <Tipo>01</Tipo>
      <Numero>${RECEIVER_ID}</Numero>
    </Identificacion>
    <CorreoElectronico>maria@ejemplo.test</CorreoElectronico>
  </Receptor>`;

/**
 * A detached-looking XAdES signature. It nests voucher-named elements on purpose: a reader that
 * searched the whole tree by tag name would pick them up instead of the real ones.
 */
export function signatureXml(voucherNamespace: string): string {
  return `<ds:Signature xmlns:ds="http://www.w3.org/2000/09/xmldsig#" Id="firma-ficticia">
    <ds:SignedInfo>
      <ds:CanonicalizationMethod Algorithm="http://www.w3.org/TR/2001/REC-xml-c14n-20010315"/>
      <ds:SignatureMethod Algorithm="http://www.w3.org/2001/04/xmldsig-more#rsa-sha256"/>
    </ds:SignedInfo>
    <ds:SignatureValue>RklSTUEtRklDVElDSUEtREUtRUpFTVBMTw==</ds:SignatureValue>
    <ds:Object>
      <TotalComprobante xmlns="${voucherNamespace}">999999.99999</TotalComprobante>
      <Clave xmlns="${voucherNamespace}">00000000000000000000000000000000000000000000000000</Clave>
    </ds:Object>
  </ds:Signature>`;
}
