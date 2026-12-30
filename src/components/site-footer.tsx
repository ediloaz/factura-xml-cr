import Link from "next/link";
import {
  AUTHOR_NAME,
  AUTHOR_URL,
  HACIENDA_SCHEMAS_URL,
  REPO_URL,
  ROUTES,
} from "@/site";

const SIBLING_SITES = [
  { name: "Puentes CR", url: "https://puentes.ediloaz.com" },
  {
    name: "Calculadora Laboral",
    url: "https://calculadora-laboral.ediloaz.com",
  },
] as const;

const LINK =
  "inline-flex min-h-6 items-center rounded-sm underline decoration-line-strong underline-offset-4 hover:text-accent hover:decoration-accent";

export function SiteFooter() {
  return (
    <footer className="site-footer border-t border-line bg-canvas text-sm text-ink-muted">
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 sm:grid-cols-[1fr_auto_auto] sm:gap-10 sm:px-6 lg:px-8">
        <div className="max-w-md space-y-2">
          <p className="font-medium text-ink">
            Independiente del Ministerio de Hacienda.
          </p>
          <p>
            Lee los XML según los{" "}
            <a href={HACIENDA_SCHEMAS_URL} className={LINK}>
              Anexos y Estructuras de Hacienda
            </a>
            . Hecho por{" "}
            <a href={AUTHOR_URL} className={LINK}>
              {AUTHOR_NAME}
            </a>
            .
          </p>
        </div>
        <nav aria-label="Sobre el sitio">
          <ul className="space-y-1.5">
            <li>
              <Link href={ROUTES.pdfGuide} className={LINK}>
                Guardar un XML en PDF
              </Link>
            </li>
            <li>
              <Link href={ROUTES.privacy} className={LINK}>
                Privacidad
              </Link>
            </li>
            <li>
              <a href={REPO_URL} className={LINK}>
                Código en GitHub
              </a>
            </li>
          </ul>
        </nav>
        <nav aria-label="Otros proyectos">
          <ul className="space-y-1.5">
            {SIBLING_SITES.map((site) => (
              <li key={site.url}>
                <a href={site.url} className={LINK}>
                  {site.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
