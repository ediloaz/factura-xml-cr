import { ContentPage } from "@/components/content/prose";
import { pageMetadata } from "@/seo/page-metadata";
import { REPO_URL, ROUTES, SITE_NAME } from "@/site";

const VERCEL_PRIVACY_URL = "https://vercel.com/legal/privacy-policy";

export const metadata = pageMetadata({
  title: `Privacidad | ${SITE_NAME}`,
  description:
    "Cómo trata tus datos el visor de facturas XML: los archivos se leen en tu navegador, no se envían ni se guardan, y el sitio no usa cookies ni analítica.",
  path: ROUTES.privacy,
});

export default function Privacy() {
  return (
    <ContentPage
      title="Privacidad"
      lead={`${SITE_NAME} lee tus archivos en tu navegador: no hay un servidor que los reciba, ni cuentas, ni analítica. Esto es lo que pasa con tus datos.`}
    >
      <h2>Tus archivos no salen de tu dispositivo</h2>
      <p>
        Cuando elegís un XML, el navegador lo lee en la memoria de tu
        dispositivo y el visor lo muestra ahí mismo. El archivo, su nombre y sus
        datos no se envían a ningún servidor ni se ponen en la dirección de la
        página.
      </p>
      <p>
        Hay un solo documento abierto a la vez. Al abrir otro, tocar «Limpiar
        todo» o recargar la página, lo anterior se descarta.
      </p>

      <h2>Nada se guarda</h2>
      <p>
        El sitio no usa cookies, <code>localStorage</code>,{" "}
        <code>sessionStorage</code> ni IndexedDB, y no guarda el contenido de
        tus archivos en ninguna caché. Al volver a entrar, no se recupera nada.
      </p>

      <h2>Sin analítica ni terceros</h2>
      <p>
        No hay analítica, publicidad, rastreadores, reportes de errores ni
        scripts de terceros. Las fuentes y los iconos se sirven desde el propio
        sitio.
      </p>

      <h2>Lo que hacés vos</h2>
      <ul>
        <li>
          <strong>Copiar la clave:</strong> pasa al portapapeles solo cuando
          tocás «Copiar clave».
        </li>
        <li>
          <strong>Imprimir o guardar PDF:</strong> el PDF lo genera tu navegador
          y queda donde vos elijas; el sitio no recibe una copia.
        </li>
        <li>
          <strong>El ejemplo:</strong> la demo usa datos ficticios que vienen
          con el sitio.
        </li>
      </ul>

      <h2>Alojamiento</h2>
      <p>
        El sitio son páginas estáticas alojadas en Vercel. Como cualquier
        servidor web, Vercel recibe los datos técnicos de cada visita (dirección
        IP, página pedida y navegador) para entregar las páginas y protegerlas
        de abusos, según su{" "}
        <a href={VERCEL_PRIVACY_URL} rel="noopener">
          política de privacidad
        </a>
        . Esas solicitudes nunca llevan tus archivos ni su contenido.
      </p>

      <h2>Comprobalo vos</h2>
      <p>
        El <a href={REPO_URL}>código es abierto</a>. También podés abrir las
        herramientas de desarrollo del navegador, en la pestaña Red, y ver que
        al abrir un XML no sale ninguna solicitud con tus datos.
      </p>
      <p>
        Si tenés una consulta, abrí un issue en el repositorio. Última
        actualización: 29 de diciembre de 2026.
      </p>
    </ContentPage>
  );
}
