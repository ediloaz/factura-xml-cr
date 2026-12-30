import Link from "next/link";
import { ContentPage } from "@/components/content/prose";
import { pageMetadata } from "@/seo/page-metadata";
import { DEMO_URL, ROUTES } from "@/site";

const TITLE = "Cómo guardar una factura XML en PDF";

export const metadata = pageMetadata({
  title: `${TITLE} | Costa Rica`,
  description:
    "Pasos para pasar el XML de una factura electrónica de Costa Rica a PDF en el celular o la computadora, gratis y sin subir el archivo. Diferencias entre XML y PDF.",
  path: ROUTES.pdfGuide,
});

export default function PdfGuide() {
  return (
    <ContentPage
      title={TITLE}
      lead="El XML de una factura no se lee bien con un doble clic. El visor lo convierte en un documento claro y tu navegador lo guarda como PDF, sin que el archivo salga de tu dispositivo."
    >
      <h2>XML y PDF no son lo mismo</h2>
      <ul>
        <li>
          <strong>El XML es el comprobante electrónico:</strong> el archivo
          firmado que el emisor envía a Hacienda y que te llega por correo. Es
          el que hay que conservar.
        </li>
        <li>
          <strong>El PDF es una copia para leer:</strong> sirve para imprimir,
          adjuntar o archivar a la vista. El que sale de este visor es
          informativo: no verifica la firma digital ni la aceptación de Hacienda
          y no reemplaza el XML original.
        </li>
      </ul>
      <p>Por eso, guardá los dos: el PDF para leer y el XML como respaldo.</p>

      <h2>En la computadora</h2>
      <ol>
        <li>
          Entrá al <Link href={ROUTES.home}>visor</Link>, tocá «Abrir XML» y
          elegí el archivo, o arrastralo a la página.
        </li>
        <li>
          Revisá que el título sea el del comprobante que esperabas: factura,
          nota de crédito, tiquete u otro.
        </li>
        <li>Tocá «Imprimir o guardar PDF» (o usá Ctrl + P, Cmd + P en Mac).</li>
        <li>
          En «Destino» o «Impresora», elegí «Guardar como PDF». En Firefox se
          llama «Guardar en PDF»; en Safari está en el menú «PDF», abajo a la
          izquierda.
        </li>
        <li>Elegí papel Carta o A4 y tocá «Guardar».</li>
      </ol>

      <h2>En el celular</h2>
      <h3>Android</h3>
      <ol>
        <li>
          Entrá al visor, tocá «Abrir XML» y buscá el archivo en Descargas o en
          la carpeta donde lo guardó tu app de correo.
        </li>
        <li>Tocá «Imprimir o guardar PDF».</li>
        <li>
          En la lista de impresoras, arriba del todo, elegí «Guardar como PDF».
        </li>
        <li>Tocá el botón de PDF y elegí dónde guardarlo.</li>
      </ol>
      <h3>iPhone o iPad</h3>
      <ol>
        <li>
          Si el XML te llegó por correo, guardalo primero: tocá el adjunto,
          después Compartir y «Guardar en Archivos».
        </li>
        <li>Entrá al visor, tocá «Abrir XML» y elegilo en la app Archivos.</li>
        <li>Tocá «Imprimir o guardar PDF».</li>
        <li>
          En las opciones de impresión, tocá Compartir y elegí «Guardar en
          Archivos».
        </li>
      </ol>

      <h2>Qué queda en el PDF</h2>
      <ul>
        <li>
          Solo el documento abierto: su nombre oficial, la clave, el
          consecutivo, las partes, las líneas, los montos, las referencias y los
          avisos. Sin botones ni lista de archivos.
        </li>
        <li>
          Una factura larga ocupa varias páginas y repite los títulos de la
          tabla en cada una.
        </li>
        <li>
          Si abriste varios archivos, se imprime el activo. Para guardar otro,
          elegilo en la lista y repetí los pasos.
        </li>
      </ul>

      <h2>Si el archivo no abre</h2>
      <p>
        El visor lee los comprobantes y mensajes XML de la versión 4.4 de Costa
        Rica. Si te dice que no reconoce el archivo, puede ser de otra versión,
        de otro país, un PDF o un ZIP: si te llegó comprimido, descomprimilo
        primero. Para ver cómo queda un documento antes de abrir el tuyo,{" "}
        {/* A plain link: the viewer reads the hash when the page loads. */}
        <a href={DEMO_URL}>probá un ejemplo ficticio</a>.
      </p>
    </ContentPage>
  );
}
