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
- UI only from `@agentage/components`, by subpath (the two drawings are plain HTML).
- After a route change: `npm run build && npx agentage extension check --write && npm run format`.

## How the host serves it

- The site is the host `docs` of the `apphosts` repo (private): `docs/installation.json` pins the version.
- That host names this extension primary, so the app answers at `/` and `/<page>` beside the id form
  `/docs/<page>`. The host sends the file paths at `/` to the api part, which declares them with
  `ctx.rootRoute` (`/llms.txt`, `/llms-full.txt`, `/docs.md`, `/robots.txt`, `/sitemap.xml`,
  `/favicon.ico`, `/<slug>.md`, `/docs/<slug>.md`).
- `agentage.app.pages` lists the pages with no row in the menu: the public guides of `UNLISTED` in
  `src/lib/docs/nav.ts`, `/reference`, `/reference/*` and each guide with `audience: 'admin'`. The host answers any path that is not in the nav or in this list with 404.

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

## The API reference

- One page for each extension of `sources.json`. To add an extension, add its row there, run the refresh
  script and import the new files in `reference/contracts.ts`.
- `reference/routes.ts` refuses a route that it cannot classify (no security, an unknown scope, no
  summary). Teach the model the new form; never guess a scope.
- Only an admin sees it, with the switch "API reference" on (`src/app/admin-nav.tsx`, off by default).
  It has no row in the manifest navigation and no mirror; `src/api/public-outputs.test.ts` checks this.
  The switch hides pages, it protects nothing: the contracts are public, and each host checks the token.
- `src/app/reference/` is a lazy chunk that loads the contracts. Other code in `src/app` must not import from it.
- "Try it" sends a real call to `/api/<id>/...` of the docs host. `src/app/host-call.ts` is the one
  file that calls `fetch`: `useAppHost().api` reaches only `/api/docs`. `extension check` warns about it.

## Hide a guide

Add `audience: 'admin'` to its `DocPage` in `src/lib/docs/content/`, then run
`WRITE_NAV=1 npx vitest run src/lib/docs/nav.test.ts` to write the manifest. The page then leaves the
navigation, the search, `llms*.txt`, the sitemap and the mirrors, and opens only for an admin with the
switch on. Links to it in the other pages stay: remove them by hand.

## Public endpoints

Public endpoints shown in the docs text, and the site sitemap line of robots.txt, are content data
in `src/lib/docs/endpoints.json`. Part code never calls them; the kit sealing rule covers code files.

## Page head data

`pageMeta` in `src/lib/docs/page-meta.ts` makes the title, the description (the lede of the page) and
the canonical address (the origin, `/<slug>`). `applyPageMeta` in `src/app/page-meta.ts` writes them to
the head and replaces the values in place on every navigation.
