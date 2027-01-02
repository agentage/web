# CLAUDE.md - extensions/docs of agentage/web

For an agent that changes this folder. What it is: [README.md](README.md). The kit rules:
[Build an extension](https://github.com/agentage/kit/blob/master/docs/build-an-extension.md).

## Rules

- A part imports only its own folder and `src/lib/`. The page data lives in `src/lib/docs` because
  the api part (markdown mirrors) and the app part (renderer) both read it.
- This folder is the source of the docs text: change a page here.
- The `sealing` rule scans strings: write no absolute agentage URL as one literal (content data
  lives in `src/lib/docs/endpoints.json`), no `listen(` and no `process` value.
- The `Markdown` component drops the `vscode:` and `cursor:` schemes; `DocMarkdown` restores them.
- UI only from `@agentage/components`, by subpath (the two diagrams are plain SVG).
- After a route change: `npm run build && npx agentage extension check --write && npm run format`.

## How the host serves it

- The site is the host `docs` of the `apphosts` repo (private): `docs/installation.json` pins the version.
- That host names this extension primary, so the app answers at `/` and `/<page>` beside the id form
  `/docs/<page>`. The host sends the file paths at `/` to the api part, which declares them with
  `ctx.rootRoute` (`/llms.txt`, `/llms-full.txt`, `/docs.md`, `/robots.txt`, `/sitemap.xml`,
  `/favicon.ico`, `/<slug>.md`, `/docs/<slug>.md`).
- `agentage.app.pages` is an empty list, because every page is in the nav. The host answers any other
  path with 404.

## Source of the content

This folder is the only source of the docs text. The `llms*.txt` files and the sitemap of `root` are
built from `src/lib/docs` (`extensions/landing/scripts/gen-docs.mjs`). A change here reaches those files
at the next release of `root`, and a change in this folder alone releases only `docs`.

## The contracts

`src/lib/docs/contracts/` holds copies of the public contracts of the extensions that
`src/lib/docs/reference/sources.json` lists. The Memory pages and the API reference are built from
them. Never edit a copy by hand.

- Memory: `openapi.json` and `memory.mcpc.json` (the tests of `extensions/landing` read these names).
  Each other id: `<id>/openapi.json`, and `<id>/tools.json` when it has MCP tools.
- Refresh after a release: `node scripts/refresh-contracts.mjs`. It reads the live hosts and needs no
  sign-in. Compare only: add `--check`.
- The tools of `cloud` and `logs` have no inputs and short descriptions, because their MCP endpoints
  want a token.
- `settings.json` (the memory limit) is on no live host. Compare it with `agentage.settings.cap` in
  the `package.json` of the Memory extension (private repo `agentage/host-platform`).
- `src/lib/docs/contracts.test.ts` fails when a guide names a tool, a REST route or a scope that the
  Memory contract does not have.
- A new Memory tool needs its prose and examples in `src/lib/docs/tool-texts.ts`, a new Memory route in
  `src/lib/docs/endpoint-texts.ts` (a token route in `token-endpoint-texts.ts`); the tests fail without them. The answer examples of routes whose
  contract has no `data` schema (memories, notes, search, file list) are checked by a person only.

## Public endpoints

Public endpoints shown in the docs text, and the site sitemap line of robots.txt, are content data
in `src/lib/docs/endpoints.json`. Part code never calls them; the kit sealing rule covers code files.

## Page head data

`pageMeta` in `src/lib/docs/page-meta.ts` makes the title, the description (the lede of the page) and
the canonical address (the origin, `/<slug>`). `applyPageMeta` in `src/app/page-meta.ts` writes them to
the head and replaces the values in place on every navigation.
