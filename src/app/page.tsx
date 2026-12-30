import { ShieldCheck } from "lucide-react";
import { FAQS } from "@/components/home/faq";
import { HomeContent } from "@/components/home/home-content";
import { DemoBoot } from "@/components/viewer/demo-boot";
import { Viewer } from "@/components/viewer/viewer";
import { JsonLd } from "@/seo/json-ld";
import { pageMetadata } from "@/seo/page-metadata";
import { faqPage, webApplication } from "@/seo/structured-data";
import { ROUTES } from "@/site";

const DESCRIPTION =
  "Abrí gratis el XML de tu factura electrónica, nota de crédito o tiquete de Costa Rica (v4.4) y leelo como documento. El archivo no sale de tu navegador.";

export const metadata = pageMetadata({
  title: "Visor de facturas y comprobantes XML 4.4 | Costa Rica",
  description: DESCRIPTION,
  path: ROUTES.home,
});

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
      <JsonLd data={webApplication(DESCRIPTION)} />
      <JsonLd data={faqPage(FAQS)} />
      <section aria-labelledby="titulo" className="pt-6 pb-6 sm:pt-10 sm:pb-8">
        <h1
          id="titulo"
          className="max-w-3xl text-[1.625rem] leading-tight font-semibold tracking-tight text-balance sm:text-4xl"
        >
          Visor de facturas y comprobantes electrónicos XML de Costa Rica
        </h1>
        <p className="mt-3 flex max-w-2xl items-start gap-2 text-ink-muted sm:text-lg">
          <ShieldCheck
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-accent sm:mt-1"
          />
          <span>
            Tus documentos se procesan en este dispositivo. Los archivos no se
            envían a ningún servidor.
          </span>
        </p>
      </section>
      <DemoBoot />
      <Viewer />
      <HomeContent />
    </div>
  );
}
