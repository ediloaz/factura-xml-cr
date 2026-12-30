import type { ReactNode } from "react";

/** Reading typography for the content pages and the home sections: headings, paragraphs, lists, links. */
export const PROSE =
  "max-w-3xl leading-relaxed text-ink-muted [&_a]:font-medium [&_code]:font-mono [&_code]:text-[0.9em] [&_a]:text-accent [&_a]:underline [&_a]:decoration-accent/40 [&_a]:underline-offset-4 [&_a:hover]:decoration-accent [&_h2]:mt-12 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-balance [&_h2]:text-ink sm:[&_h2]:text-2xl [&_h3]:mt-6 [&_h3]:font-semibold [&_h3]:text-ink [&_li]:mt-2 [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-3 [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6";

/** The layout of a text page: one readable column with its H1 and a lead paragraph. */
export function ContentPage({
  title,
  lead,
  children,
}: {
  title: string;
  lead: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className="mx-auto w-full max-w-6xl px-4 pt-6 pb-16 sm:px-6 sm:pt-10 lg:px-8">
      <h1 className="max-w-3xl text-[1.625rem] leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
        {title}
      </h1>
      <p className="mt-3 max-w-2xl text-ink-muted sm:text-lg">{lead}</p>
      <div className={PROSE}>{children}</div>
    </article>
  );
}
