# docs

The live documentation of Agentage Memory (the content of the old docs site), as an extension (id
`docs`). In the docs shell it has 13 pages at `/docs` and `/docs/<slug>` (connect, the six client
pages, mcp-server, mcp-tools, prompt-examples, rest-api, troubleshoot). As the primary extension
of its host it also owns the root of the host: the app pages answer at `/` and `/<page>`, and the
api part answers the old files at the root (`/llms.txt`, `/llms-full.txt`, `/docs.md`,
`/robots.txt`, `/sitemap.xml`, `/favicon.ico`, `/<slug>.md` and `/docs/<slug>.md`).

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

`src/lib/docs/content/*.ts`: one typed `DocPage` per page of the old landing site, texts unchanged.
The markdown generators are pure functions in `src/lib/docs/markdown.ts` and `page-markdown.ts`.
