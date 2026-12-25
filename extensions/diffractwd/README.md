# diffractwd

The site [diffractwd.com](https://diffractwd.com) as an extension: the folder `extensions/diffractwd` of the `agentage/web` repo (id `diffractwd`, one part, `pages`). It has no data, no setting and no secret.

```bash
npm ci
npm run verify                  # type-check, lint, format, build, tests
npx agentage extension check    # PASS diffractwd <version> conforms
```

| Path                      | What                                                                     |
| ------------------------- | ------------------------------------------------------------------------ |
| `site/`                   | the Next.js site, with its own `package.json` and lockfile               |
| `site/public/downloads/`  | the 3 released files of DiffractWD; a test pins their SHA-256            |
| `scripts/export-site.mjs` | exports `site/` to static files in `dist/pages/site/`                    |
| `src/pages/index.ts`      | serves the export, with the content types that a path does not show      |
| `src/pages/redirects.ts`  | the old addresses; the targets are absolute, because the kit asks for it |

- The site keeps its own look and does not use `@agentage/components`. This is an accepted exception of the owner (2026-12-25).
- Every absolute address is `https://diffractwd.com`, on every host. The part does not add `noindex`; that is work of the edge.
- Google Analytics 4: the manifest key `analytics` opens the policy, and `site/public/ga.js` starts the tag. Keep the start code in that file: inline code that a script adds in the browser is refused.
- Link a file with a plain `<a>`, not with `next/link`: the client router asks for page data that a file does not have.

A merge to master is the release. A pull request in the apphosts repo (private) installs the version.

[MIT](LICENSE).
