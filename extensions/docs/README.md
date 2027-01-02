# docs

The site [docs.agentage.io](https://docs.agentage.io): the documentation of Agentage Memory, as an
extension (id `docs`). In the docs shell it has 17 pages at `/docs` and `/docs/<slug>` (mcps, connectors, connect, the eight client
pages, mcp-server, mcp-tools, prompt-examples, rest-api, troubleshoot). An admin can also turn on
the API reference at `/docs/reference` and `/docs/reference/<extension id>`. As the primary extension
of its host it also owns the root of the host: the app pages answer at `/` and `/<page>`, and the
api part answers the files at the root (`/llms.txt`, `/llms-full.txt`, `/docs.md`,
`/robots.txt`, `/sitemap.xml`, `/favicon.ico`, `/<slug>.md` and `/docs/<slug>.md`, with `overview` as the slug of the first page).

## Quick start

You need Node 22 or newer and npm 10 or newer.

```bash
npm ci
npm run verify
```

Run the folder on an app host with the docs shell and open `/docs` (or `/` when the
installation names it as the primary extension).

## What it serves

| Part | Folder    | What it serves                                                                                                                                                                               |
| ---- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| api  | `src/api` | public mirrors: `/api/docs/llms.txt`, `llms-full.txt`, `docs.md`, `md/{slug}`, `robots.txt`, `sitemap.xml`; the same documents as root routes at the old host addresses, plus `/favicon.ico` |
| app  | `src/app` | the pages in the shell: renderer built from `@agentage/components`, nav, "On this page"                                                                                                      |
| -    | `src/lib` | the typed page data, the nav and the markdown generators, shared by both parts                                                                                                               |

The contract is [openapi.json](openapi.json) (generated; never edit by hand). The root routes
stay out of it (they are documents, no token and no envelope).

## Where the content comes from

`src/lib/docs/content/*.ts`: one typed `DocPage` per page. The rows of the MCP and REST references are
built from the contract files in `src/lib/docs/contracts/`; [CLAUDE.md](CLAUDE.md) says how to refresh them.
The API reference is built from the same folder: `src/lib/docs/reference/` turns each contract into routes
and tools, and `src/app/reference/` draws them.
The markdown generators are pure functions in `src/lib/docs`: `page-markdown.ts` (one page), `markdown.ts`
(`llms-full.txt` and `docs.md`) and `llms-txt.ts`. Every link in them goes to a markdown mirror (`doc-urls.ts`).
