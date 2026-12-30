import Link from "next/link";
import { PROSE } from "@/components/content/prose";
import { MESSAGE_TYPES, VOUCHER_TYPES } from "@/domain";
import { ROUTES } from "@/site";
import { FAQS } from "./faq";

const TYPE_LIST =
  "mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2 [&_dd]:mt-1 [&_dt]:flex [&_dt]:items-baseline [&_dt]:gap-2 [&_dt]:font-semibold [&_dt]:text-ink";

function CodeBadge({ code }: { code: string }) {
  return (
    <span className="rounded-sm bg-sunken px-1.5 font-mono text-sm font-medium text-ink-muted">
      <span className="sr-only">Código </span>
      {code}
    </span>
  );
}

/**
 * What the viewer opens and how to read it, in the initial HTML under the viewer. None of it is
 * printed: the print sheet keeps only the open document.
 */
export function HomeContent() {
  return (
    <div className="mt-16 border-t border-line pt-4">
      <div className={PROSE}>
        <section aria-labelledby="comprobantes">
          <h2 id="comprobantes">Qué comprobantes abre</h2>
          <p>
            Para ver una factura electrónica XML de Costa Rica no hace falta
            instalar nada: el visor abre los siete comprobantes de la versión
            4.4 y reconoce cada uno por la raíz y el espacio de nombres del XML,
            nunca por el nombre del archivo.
          </p>
          <dl className={TYPE_LIST}>
            {VOUCHER_TYPES.map((type) => (
              <div key={type.kind}>
                <dt>
                  {type.name} <CodeBadge code={type.code} />
                </dt>
                <dd>{type.description}</dd>
              </div>
            ))}
          </dl>
          <p>
            También abre los dos mensajes que acompañan a un comprobante, que no
            son comprobantes:
          </p>
          <dl className={TYPE_LIST}>
            {MESSAGE_TYPES.map((type) => (
              <div key={type.kind}>
                <dt>{type.name}</dt>
                <dd>{type.description}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="notas">
          <h2 id="notas">Nota de crédito o nota de débito: cuál es cuál</h2>
          <p>
            Las dos corrigen un comprobante que ya se emitió, lo citan en
            «Documentos de referencia» y explican el motivo del ajuste. La
            diferencia está en el sentido del cambio:
          </p>
          <ul>
            <li>
              <strong>Nota de crédito (03):</strong> registra una disminución o
              la anulación del importe, como un descuento posterior, una
              devolución o un cobro de más.
            </li>
            <li>
              <strong>Nota de débito (02):</strong> registra un aumento, como un
              cargo que faltó o un cobro de menos.
            </li>
          </ul>
          <p>
            Si querés abrir una nota de crédito XML, el visor la titula con su
            nombre oficial y muestra el monto tal como viene en el archivo: no
            lo vuelve negativo ni calcula cuánto queda por pagar de la factura
            original.
          </p>
        </section>

        <section aria-labelledby="mensajes">
          <h2 id="mensajes">Cómo reconocer un mensaje de Hacienda</h2>
          <p>
            Junto con la factura suelen llegar otros XML más cortos. No son
            comprobantes: son mensajes sobre uno, y se reconocen por la raíz del
            archivo.
          </p>
          <ul>
            <li>
              <strong>Respuesta de Hacienda</strong> (
              <code>MensajeHacienda</code>): el estado que Hacienda comunicó
              sobre el comprobante, con su detalle y la clave de 50 dígitos del
              comprobante al que se refiere. El visor lo presenta como «Estado
              indicado en el XML».
            </li>
            <li>
              <strong>Confirmación del receptor</strong> (
              <code>MensajeReceptor</code>): la decisión de quien recibió el
              comprobante: aceptación, aceptación parcial o rechazo. Es del
              receptor, no de Hacienda.
            </li>
          </ul>
          <p>
            Ninguno de los dos trae líneas ni productos. Si buscabas el detalle
            de la compra, abrí el XML del comprobante original.
          </p>
        </section>

        <section aria-labelledby="exportacion">
          <h2 id="exportacion">
            Factura internacional: la factura electrónica de exportación
          </h2>
          <p>
            Si buscás cómo abrir una «factura internacional» de Costa Rica, la
            que contempla el visor es la factura electrónica de exportación (09)
            de la versión 4.4: la que emite un contribuyente costarricense por
            una venta de bienes o servicios al exterior. Muestra el cliente
            extranjero, la moneda, el tipo de cambio y la partida arancelaria de
            cada línea cuando el XML la trae.
          </p>
          <p>
            Una factura en dólares o a un cliente del exterior no es por eso una
            exportación: el tipo sale del propio XML. Las facturas emitidas en
            otros países no se abren.
          </p>
        </section>

        <section aria-labelledby="preguntas">
          <h2 id="preguntas">Preguntas frecuentes</h2>
          {FAQS.map((faq) => (
            <div key={faq.question}>
              <h3>{faq.question}</h3>
              <p>{faq.answer}</p>
            </div>
          ))}
          <p>
            Para el paso a paso, mirá{" "}
            <Link href={ROUTES.pdfGuide}>
              cómo guardar una factura XML en PDF
            </Link>{" "}
            y <Link href={ROUTES.privacy}>cómo se tratan tus archivos</Link>.
          </p>
        </section>
      </div>
    </div>
  );
}
