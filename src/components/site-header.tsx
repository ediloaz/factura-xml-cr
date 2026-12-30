import Link from "next/link";
import { BrandMark } from "@/components/brand/brand-mark";
import { DEMO_URL, SITE_NAME } from "@/site";

export function SiteHeader() {
  return (
    <header className="site-header border-b border-line bg-canvas">
      <nav
        aria-label="Principal"
        className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          className="-mx-1 flex min-h-11 items-center gap-2.5 rounded-sm px-1 text-lg font-semibold tracking-tight text-ink"
        >
          <BrandMark className="size-8 shrink-0" />
          <span>{SITE_NAME}</span>
        </Link>
        {/* A plain link: on the home it only changes the hash, which the viewer listens to; from
            another page it loads the home, and the viewer reads the hash when it mounts. */}
        <a
          href={DEMO_URL}
          className="flex min-h-11 items-center rounded-sm px-1 text-sm font-medium text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
        >
          Ver un ejemplo
        </a>
      </nav>
    </header>
  );
}
