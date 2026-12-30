# Factura XML CR

Viewer for Costa Rican electronic invoice XML files (vouchers, receiver messages and Hacienda responses), shown as a clear,
printable document. A fully static Next.js site — the file is read in memory and nothing leaves the browser.

## Stack

Next.js (App Router, static generation) · React · TypeScript · Tailwind CSS · Vitest + React Testing Library · ESLint +
Prettier · pnpm · GitHub Actions.

## Scripts

Requires Node 24 (see `.nvmrc`) and pnpm (`corepack enable`).

| Command              | What it does                                          |
| -------------------- | ----------------------------------------------------- |
| `pnpm dev`           | Development server                                    |
| `pnpm build`         | Production build                                      |
| `pnpm start`         | Serve the production build                            |
| `pnpm lint`          | ESLint and Prettier check                             |
| `pnpm format`        | Format every file with Prettier                       |
| `pnpm typecheck`     | TypeScript type check                                 |
| `pnpm test`          | Unit and component tests                              |
| `pnpm test:coverage` | Tests with coverage for `src/xml`, `domain`, `format` |

## License

[MIT](LICENSE)
