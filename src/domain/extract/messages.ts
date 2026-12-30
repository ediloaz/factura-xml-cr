import type { NodeReader } from "@/xml/reader";

import type { MessageType } from "../catalog";
import {
  HACIENDA_MESSAGE_STATES,
  IDENTIFICATION_TYPES,
  RECEIVER_MESSAGE_RESULTS,
  TAX_CONDITIONS,
} from "../codes";
import { checkConfirmationConsecutive } from "../consistency";
import type {
  HaciendaMessage,
  MessageParty,
  ParsedDocument,
  ReceiverMessage,
} from "../model";
import type { Warning } from "../result";

import { amountAt, codeAt, compact, textAt } from "./fields";

function partialWarning(missing: readonly string[]): Warning[] {
  if (missing.length === 0) return [];
  return [
    {
      code: "partial",
      missing,
      message: `Lectura parcial: el XML no trae ${missing.join(", ")}. Lo demás se muestra tal como viene.`,
    },
  ];
}

function missingLabels(
  checks: ReadonlyArray<readonly [unknown, string]>,
): string[] {
  return checks
    .filter(([value]) => value === undefined)
    .map(([, label]) => label);
}

function extractReceiverMessage(
  root: NodeReader,
  type: MessageType,
): { document: ReceiverMessage; warnings: Warning[] } {
  const document: ReceiverMessage = {
    family: "message",
    kind: "MensajeReceptor",
    type,
    key: textAt(root, "Clave"),
    issuerId: textAt(root, "NumeroCedulaEmisor"),
    receiverId: textAt(root, "NumeroCedulaReceptor"),
    issuedAt: textAt(root, "FechaEmisionDoc"),
    result: codeAt(root, RECEIVER_MESSAGE_RESULTS, "Mensaje"),
    detail: textAt(root, "DetalleMensaje"),
    taxTotal: amountAt(root, "MontoTotalImpuesto"),
    activityCode: textAt(root, "CodigoActividad"),
    taxCondition: codeAt(root, TAX_CONDITIONS, "CondicionImpuesto"),
    creditableTax: amountAt(root, "MontoTotalImpuestoAcreditar"),
    deductibleExpense: amountAt(root, "MontoTotalDeGastoAplicable"),
    invoiceTotal: amountAt(root, "TotalFactura"),
    consecutive: textAt(root, "NumeroConsecutivoReceptor"),
  };
  return {
    document,
    warnings: [
      ...checkConfirmationConsecutive(
        document.result?.code,
        document.consecutive,
      ),
      ...partialWarning(
        missingLabels([
          [document.key, "la clave del comprobante confirmado"],
          [document.result, "el resultado de la confirmación"],
          [document.issuedAt, "la fecha de la confirmación"],
          [document.invoiceTotal, "el total de la factura"],
        ]),
      ),
    ],
  };
}

function readMessageParty(
  root: NodeReader,
  role: "Emisor" | "Receptor",
): MessageParty | undefined {
  const type = codeAt(root, IDENTIFICATION_TYPES, `TipoIdentificacion${role}`);
  const number = textAt(root, `NumeroCedula${role}`);
  return compact<MessageParty>({
    name: textAt(root, `Nombre${role}`),
    identification: compact({ type, number }),
  });
}

function extractHaciendaMessage(
  root: NodeReader,
  type: MessageType,
): { document: HaciendaMessage; warnings: Warning[] } {
  const document: HaciendaMessage = {
    family: "message",
    kind: "MensajeHacienda",
    type,
    key: textAt(root, "Clave"),
    issuer: readMessageParty(root, "Emisor"),
    receiver: readMessageParty(root, "Receptor"),
    state: codeAt(root, HACIENDA_MESSAGE_STATES, "Mensaje"),
    stateText: textAt(root, "EstadoMensaje"),
    detail: textAt(root, "DetalleMensaje"),
    taxTotal: amountAt(root, "MontoTotalImpuesto"),
    invoiceTotal: amountAt(root, "TotalFactura"),
  };
  return {
    document,
    warnings: partialWarning(
      missingLabels([
        [document.key, "la clave del comprobante"],
        [document.state ?? document.stateText, "el estado del mensaje"],
        [document.invoiceTotal, "el total de la factura"],
      ]),
    ),
  };
}

export function extractMessage(
  root: NodeReader,
  type: MessageType,
): { document: ParsedDocument; warnings: Warning[] } {
  return type.kind === "MensajeReceptor"
    ? extractReceiverMessage(root, type)
    : extractHaciendaMessage(root, type);
}
