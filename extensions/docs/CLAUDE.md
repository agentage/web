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

## The deployment row (not done yet)

- `apphosts` `<host>/installation.json`: `{ "id": "docs", "version", "expose": { "api": "public", "app": "public" } }`.
- `apphosts` `build.json`: `sources.docs`, `parts.<host>.docs` (`api`, `app`).
- The host names this extension primary (`"primary": "docs"` in the installation): the app
  answers at `/` and `/<page>` beside the id form, and the host forwards the file paths at /
  to the api part, whose `ctx.rootRoute` declarations carry the old addresses
  (`/llms.txt`, `/llms-full.txt`, `/docs.md`, `/robots.txt`, `/sitemap.xml`, `/favicon.ico`,
  `/<slug>.md`, `/docs/<slug>.md`).
- `agentage.app.pages` (an empty list: every page is in the nav) makes the host answer any other path with 404. The host program must be 0.12.2 or later before a version with this key is installed: an older router refuses the row (state `down`).

## Source of the content

The pages are a port of the old docs site (source repo `agentage/landing`, archived). This folder
is now the only source of the docs text: the `llms*.txt` files and the sitemap of `root` are built
from `src/lib/docs` (`extensions/landing/scripts/gen-docs.mjs`). A change here reaches those files at
the next release of `root`. A reviewer must not compare with it.

## The Memory contracts

`src/lib/docs/contracts/` holds copies of the public contracts of the Memory extension (private repo
`agentage/host-platform`, folder `extensions/memory`). The reference pages are built from them, and
`src/lib/docs/contracts.test.ts` fails when a page names a tool, a REST route or a scope that the contract does not have.
Never edit a copy by hand.

- Refresh after a Memory release: `node scripts/refresh-contracts.mjs`. It takes the newest `memory@`
  release, or the ref you give it, and needs a `gh` sign-in that can read the repo.
- Compare only: `node scripts/refresh-contracts.mjs --check`. CI cannot run it, because the repo is private.
- A new tool needs its prose and examples in `src/lib/docs/tool-texts.ts`, a new route in
  `src/lib/docs/endpoint-texts.ts`; the tests fail without them. The answer examples of routes whose
  contract has no `data` schema (memories, notes, search, file list) are checked by a person only.

## Public endpoints

Public endpoints shown in the docs text, and the site sitemap line of robots.txt, are content data
in `src/lib/docs/endpoints.json`. Part code never calls them; the kit sealing rule covers code files.

## Captured page head data

The titles and descriptions of the 13 pages are captured live data in `src/lib/docs/page-meta.json`
(captured 2026-12-06). `pageMeta` in `src/lib/docs/page-meta.ts` returns them with the canonical
address in the host form (the origin, `/<slug>`); `applyPageMeta` in `src/app/page-meta.ts` writes
the head, replacing the values in place on every navigation.
