import { ShieldCheck } from "lucide-react";
import { Viewer } from "@/components/viewer/viewer";

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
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
      <Viewer />
    </div>
  );
}
