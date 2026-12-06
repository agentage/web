# docs

The live documentation of Agentage Memory (the content of the old docs site), as an extension (id
`docs`) that runs in the docs shell. It has 13 pages at the live URLs: `/docs` and
`/docs/<slug>` (connect, the six client pages, mcp-server, mcp-tools, prompt-examples, rest-api,
troubleshoot).

## Quick start

You need Node 22 or newer and npm 10 or newer.

```bash
npm ci
npm run verify
```

Run the folder on an app host with the docs shell and open `/docs`.

## What it serves

| Part | Folder    | What it serves                                                                                             |
| ---- | --------- | ---------------------------------------------------------------------------------------------------------- |
| api  | `src/api` | public mirrors: `/api/docs/llms.txt`, `llms-full.txt`, `docs.md`, `md/{slug}`, `robots.txt`, `sitemap.xml` |
| app  | `src/app` | the pages in the shell: renderer built from `@agentage/components`, nav, "On this page"                    |
| -    | `src/lib` | the typed page data, the nav and the markdown generators, shared by both parts                             |

The contract is [openapi.json](openapi.json) (generated; never edit by hand).

## Where the content comes from

`src/lib/docs/content/*.ts`: one typed `DocPage` per page of the old landing site, texts unchanged.
The markdown generators are pure functions in `src/lib/docs/markdown.ts` and `page-markdown.ts`.
