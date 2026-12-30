# Factura XML CR

A free viewer for Costa Rican electronic invoice XML files, version 4.4. It opens the seven vouchers and the two messages that
go with them, tells which one it is from the XML itself and shows it as a clear, printable document. It is a fully static
Next.js site: the file is read in memory, in the browser, and nothing about it leaves the device.

**Live:** https://factura.ediloaz.com · **Demo with fictitious data:** https://factura.ediloaz.com/#demo

| Phone                                                              | Desktop                                                                     |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| ![Home page on a phone](docs/screenshots/mobile-home.png)          | ![Invoice from the demo on a desktop](docs/screenshots/desktop-invoice.png) |
| ![Credit note on a phone](docs/screenshots/mobile-credit-note.png) | ![Receiver confirmation](docs/screenshots/desktop-receiver-message.png)     |

Every screenshot comes from the built-in demo: names, IDs, keys and amounts are invented.

## What it opens

Detection uses only the root element's local name and its exact namespace
(`https://cdn.comprobanteselectronicos.go.cr/xml-schemas/v4.4/` plus the schema's own suffix). The file name, nested nodes,
currency symbols and references are never used to guess the type.

| Code | Root element                    | Shown as                           | Highlighted amount          |
| ---- | ------------------------------- | ---------------------------------- | --------------------------- |
| 01   | `FacturaElectronica`            | Factura electrónica                | Total de la factura         |
| 02   | `NotaDebitoElectronica`         | Nota de débito electrónica         | Monto de la nota de débito  |
| 03   | `NotaCreditoElectronica`        | Nota de crédito electrónica        | Monto de la nota de crédito |
| 04   | `TiqueteElectronico`            | Tiquete electrónico                | Total del tiquete           |
| 08   | `FacturaElectronicaCompra`      | Factura electrónica de compra      | Total de la compra          |
| 09   | `FacturaElectronicaExportacion` | Factura electrónica de exportación | Total de la exportación     |
| 10   | `ReciboElectronicoPago`         | Recibo electrónico de pago         | Monto del pago              |

And the two messages, each with its own compact view and no product table:

- `MensajeReceptor` — _Confirmación del receptor_: acceptance, partial acceptance or rejection, the key of the voucher it
  answers and its own consecutive (types 05, 06 and 07).
- `MensajeHacienda` — _Respuesta de Hacienda_: the state written in the XML, its detail and the key.

Every view starts with the official name, "XML 4.4" and, for vouchers, the two-digit code, followed by the type's
description, key and consecutive. The rest reads like a printed voucher, the same on screen and on paper: the highlighted
amount, the parties side by side, one strip with the terms of the operation (sale condition, payment, currency, activity),
the line table and the totals aligned to the right. The consecutive's document type is checked against the root, and the key against the consecutive: a mismatch
is shown (and printed) as a warning, without changing the type or correcting any data. Missing sections are reported as a
partial reading; a document is never treated as invalid for lacking a field that belongs to another type.

### Independent catalogs

Voucher types, identification types, reference document types (note 10, including 19 and 20), reference codes (note 9,
including 13–17), message results, sale conditions, payment methods, tax and VAT rate codes, exemptions, other charges and
discounts are separate typed catalogs in `src/domain/codes.ts` and `src/domain/catalog.ts`. An unknown code keeps its
original value with a neutral label.

### Amounts

Amounts stay decimal strings from the XML to the screen: nothing is parsed into a float, VAT is never recalculated and up to
five decimals are kept. The currency comes from `ResumenFactura/CodigoTipoMoneda`; without one, no currency is assumed.
Zero, absent and invalid are three different things.

## Privacy

- The file is read with `File.arrayBuffer()` and parsed with the browser's `DOMParser`. Only the active document's model is
  kept in memory; switching files or pressing "Limpiar todo" drops it.
- No backend, route handlers, server actions, middleware, cookies, `localStorage`, `sessionStorage`, IndexedDB, analytics,
  error reporting or third-party scripts. Reloading the page brings nothing back.
- File data never reaches a URL. The demo is selected with `#demo`; the user's files never are.
- The end-to-end suite checks this on every push: a file opens with the network cut after the page loaded, every request
  made while files are open is inspected (URL, headers and body) for the file name and the file's values, all requests stay
  on the site's origin, and storage, cookies, IndexedDB and Cache Storage stay empty before and after a reload.

The [privacy page](https://factura.ediloaz.com/privacidad) explains the same in Spanish for the people who use the site.

## Safe reading

- `<!DOCTYPE` and `<!ENTITY` are rejected before parsing, so no entity or external reference can be resolved.
- Files over 5 MiB are rejected before they are read; trees deeper than 32 levels or with more than 200 000 elements are
  rejected after parsing. Bytes that are not valid UTF-8 (with or without BOM) are rejected too.
- PDFs, ZIP files, HTML pages, malformed XML, other versions (4.3, 4.2) and other countries' schemas each get their own
  message saying what was detected and how to continue.
- Fields are read by specific paths, only from direct children in the root's namespace: the `ds:Signature`, foreign
  extensions and nested elements with the same name are ignored.
- Every value is rendered as escaped React text. The only `dangerouslySetInnerHTML` in the code carries static strings
  written in this repo (JSON-LD and a one-line script for the demo link), never file content.

## Limits

This is a reading aid, not a validator:

- It does **not** verify the digital signature, validate the full XSD or apply tax rules.
- It does **not** say whether Hacienda accepted a voucher; a _Respuesta de Hacienda_ shows the state written in the file.
- It does **not** issue, modify or add up vouchers, and it is not affiliated with the Ministerio de Hacienda.

## Printing

"Imprimir o guardar PDF" prints only the active document on Letter or A4: every line (also the ones collapsed on a phone),
the table header repeated on each page, no cut columns and none of the page's controls, navigation or content. The end-to-end
suite prints real PDFs and reads their text page by page.

## Architecture

```
src/
  xml/         preflight (size, encoding, PDF/ZIP/HTML/DTD) · DOMParser with limits · namespace-aware reader
  domain/      detection by root + namespace · catalogs · typed model discriminated by kind · consistency warnings
  format/      amounts, currencies, dates with their original offset and Costa Rican IDs, formatted for es-CR
  components/  viewer (state, file list, demo) · document views shared by all types · home content
  app/         static routes, metadata, sitemap, robots, social image
  fixtures/    synthetic XML for the demo and the tests
```

`xml`, `domain` and `format` are pure TypeScript; an ESLint rule keeps React and Next.js out of them. Every page is static
(`○` in the build). The viewer is the only Client Component.

## Pages

| Route                              | Content                                                     |
| ---------------------------------- | ----------------------------------------------------------- |
| `/`                                | Viewer, the seven types, credit vs. debit notes, FAQ        |
| `/#demo`                           | The demo: the same reader over the nine fictitious examples |
| `/como-guardar-factura-xml-en-pdf` | How to save an XML as PDF on a computer, Android and iPhone |
| `/privacidad`                      | How the files are handled                                   |

Preview deployments are kept out of search engines (`noindex` meta tag, `X-Robots-Tag` header and a `Disallow: /`
robots.txt); only production is indexable.

## Official sources

Consulted while building the catalogs, never at runtime:

- [Anexos y Estructuras, ATV](https://atv.hacienda.go.cr/ATV/ComprobanteElectronico/frmAnexosyEstructuras.aspx) — the
  schemas of each root and the annex notes.
- [Actualización de Anexos y Estructuras v4.4 (April 2026)](https://www.hacienda.go.cr/docs/ActualizacionAnexosyEstructurasVersion4.4CEv2.pdf)
  — new reference codes 13–17 and reference document types 19 and 20, with no change of version or namespace.

## Getting started

Requires Node 24 (see `.nvmrc`) and pnpm 10 (`corepack enable`).

```sh
pnpm install
pnpm dev                                # http://localhost:3000
pnpm exec playwright install chromium   # once, for the end-to-end tests
```

| Command              | What it does                                                  |
| -------------------- | ------------------------------------------------------------- |
| `pnpm dev`           | Development server                                            |
| `pnpm build`         | Production build                                              |
| `pnpm start`         | Serve the production build                                    |
| `pnpm lint`          | ESLint and Prettier check                                     |
| `pnpm format`        | Format every file with Prettier                               |
| `pnpm typecheck`     | TypeScript type check                                         |
| `pnpm test`          | Unit and component tests (Vitest, React Testing Library)      |
| `pnpm test:coverage` | Unit tests with coverage for `src/xml`, `domain` and `format` |
| `pnpm test:e2e`      | End-to-end tests (Playwright) against the production build    |

## Tests

- **Unit and component** (195): the nine formats, prefixes and default namespaces, signatures, every rejection, consistency
  and partial-reading warnings, amounts and formatting, the catalogs, the views and the SEO helpers.
- **End-to-end** (48, Chromium): privacy (offline, request inspection, reload), the nine formats opened as files, switching
  inside a selection, clearing and choosing the same file again, DTDs and markup that never run, no horizontal scroll at
  360, 390, 768, 1024 and 1440 px on every page, keyboard tours with visible focus, axe, layout stability of the demo,
  printed PDFs on Letter and A4, and the SEO markup without JavaScript.

GitHub Actions runs lint, type check, unit tests and build in one job and the end-to-end suite in another, on every push and
pull request.

Lighthouse (mobile, three runs per page, December 2026), on `/`, `/#demo`, the PDF guide and the privacy page: on the
live site, 99–100 in performance and 100 in accessibility, best practices and SEO; on a local production build, 100 in
all four.

## Stack

Next.js 16 (App Router, static generation) · React 19 · TypeScript (strict) · Tailwind CSS 4 · Lucide icons · IBM Plex
served from the site · Vitest + React Testing Library · Playwright + axe · ESLint + Prettier · pnpm · GitHub Actions ·
Vercel.

## License

[MIT](LICENSE). IBM Plex is under the [SIL Open Font License](src/app/fonts/IBM-Plex-OFL.txt).
