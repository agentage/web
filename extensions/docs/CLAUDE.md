# CLAUDE.md - extensions/docs of agentage/web

For an agent that changes this folder. What it is: [README.md](README.md). The kit rules:
[Build an extension](https://github.com/agentage/kit/blob/master/docs/build-an-extension.md).

## Rules

- A part imports only its own folder and `src/lib/`. The page data lives in `src/lib/docs` because
  the api part (markdown mirrors) and the app part (renderer) both read it.
- The page texts are the live texts. Change them only with the live site; `pageMarkdown` must equal
  `https://docs.agentage.io/<slug>.md`.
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

The pages are a one-to-one port of the LIVE docs at https://docs.agentage.io (source repo
`agentage/landing`, archived, `packages/landing/src/docs`), checked against the live
`/<slug>.md` mirrors by the fixtures in `src/lib/docs/fixtures` (captured 2026-12-06): the 12 page mirrors are equal byte for byte; the other outputs differ exactly as listed under
"Differences against the live capture" below. The copy under `extensions/landing/site/src/docs` in this repo is older, is
not the source, and is removed in the clean-up after the docs host goes live. A reviewer must not
compare with it.

## Differences against the live capture

The fixture test builds each expected text from the live file with these explicit steps, so any
other difference fails the test:

- Page mirrors (`/<slug>.md`, 12 files): no difference, byte for byte.
- `/docs.md`: no difference, byte for byte (the canonical addresses are the old host form
  again: the origin for the home, `/<slug>` for a page).
- `/robots.txt`: the live text, byte for byte, including the site sitemap line.
- `/sitemap.xml`: the 13 docs addresses of the live file (the origin and `/<slug>`); the site
  pages and the blog entries of the live file are left out (they belong to the `root` extension);
  the per-request `lastmod` stamps are left out, a static mirror must not carry them.
- `/llms.txt`: the live sections `## Pages` and `## Blog` are left out (they list the
  site and the blog of the `root` extension); a closing `## Site` section is added with one line
  that links the generic site file from `endpoints.json`. Every other byte, the links and the
  mirror header line included, is the live text: on the primary host the old mirror addresses
  (`/<slug>.md`) answer again.
- `/llms-full.txt`: no live fixture. By design it holds the docs pages only, no blog posts, and
  its `Source:` lines use the host form (the origin and `/<slug>`).

## Public endpoints

Public endpoints shown in the docs text, and the site sitemap line of robots.txt, are content data
in `src/lib/docs/endpoints.json`. Part code never calls them; the kit sealing rule covers code files.

## Captured page head data

The titles and descriptions of the 13 pages are captured live data in `src/lib/docs/page-meta.json`
(captured 2026-12-06). `pageMeta` in `src/lib/docs/page-meta.ts` returns them with the canonical
address in the host form (the origin, `/<slug>`); `applyPageMeta` in `src/app/page-meta.ts` writes
the head, replacing the values in place on every navigation.
