# agentage/web

![agentage.io: a blog post in site/src/content/blog, a merge releases root@version, a release alone does not change the live site: a pull request that changes one line installs it](https://github.com/agentage/web/raw/master/docs/banner.svg)

The public sites of agentage and of its owner. Each one is an extension in its own folder, with its own version.

| Site                                                     | Folder                   | A change there releases | What it is                                                   |
| -------------------------------------------------------- | ------------------------ | ----------------------- | ------------------------------------------------------------ |
| [agentage.io](https://agentage.io)                       | `extensions/landing/`    | `root@<version>`        | home page, blog, waitlist and the discovery documents        |
| [docs.agentage.io](https://docs.agentage.io)             | `extensions/docs/`       | `docs@<version>`        | the documentation of Agentage Memory: MCP tools and REST API |
| [components.agentage.io](https://components.agentage.io) | `extensions/components/` | `components@<version>`  | the catalog of the shared UI components                      |
| [diffractwd.com](https://diffractwd.com)                 | `extensions/diffractwd/` | `diffractwd@<version>`  | the site of the DiffractWD software                          |
| [vreshch.com](https://vreshch.com)                       | `extensions/vreshch/`    | `vreshch@<version>`     | the personal site and blog of the owner                      |

The packages are private and never go to npm. The folders `docs`, `components`, `diffractwd` and `vreshch` have their own README. The rest of this page is about `extensions/landing/`.

## Quick start

You need Node 22 or newer and npm 10 or newer. The checks need no Docker and no sign-in.

```bash
cd extensions/landing
npm ci
npm run verify                    # type-check, lint, format, build, tests with coverage
npx agentage extension check      # PASS root <version> conforms
```

## What is in this repo

| Path                                   | What                                                                              |
| -------------------------------------- | --------------------------------------------------------------------------------- |
| `extensions/landing/site/`             | the Next.js site; `scripts/export-site.mjs` exports it to static files            |
| `extensions/landing/site/src/content/` | content as data: blog posts at `blog/<slug>/article.md`                           |
| `extensions/landing/src/api/`          | the api part: `/api/root/subscribers` and two `/.well-known/` documents           |
| `extensions/landing/migrations/`       | the store part: postgres, the `subscribers` table                                 |
| `extensions/landing/openapi.json`      | every api route; generated, never edit by hand                                    |
| `docs/`                                | [docs/develop.md](docs/develop.md): routes, what `up` starts, the site, the words |

The three parts are pages (the exported site), api and store.

## How content is added

To add a blog post, create `extensions/landing/site/src/content/blog/<slug>/article.md` with the front matter of an existing post. Put its images in `extensions/landing/site/public/blog/<slug>/images/`. Quote YAML dates. Open a pull request. A merge publishes the post: it is a change to real content, so it releases a new version of the site.

## How to work on it

```bash
cd extensions/landing
npm ci
mkdir -p .agentage && cp secrets.example.json .agentage/secrets.json   # resend "off" sends no mail
npx agentage extension up --docker    # needs Docker; ports 4280 and 4281 free; serves localhost:4280
npx agentage extension down           # removes the containers, network and volume
```

An api call needs a token: `T=$(npx agentage extension token --scope root:admin)`. Details and routes: [docs/develop.md](docs/develop.md). Coverage must stay at 70 percent or more.

## How a change is released

A merge to master is the release. `release.yml` calls the kit workflow, which runs `agentage extension release --changed`. A released version never changes: a fix is a new merge.

For each folder of the first table with a real change since its last tag, the workflow makes a date version `YYYY.MDD.N`, the tag `<id>@<version>`, the images, and a GitHub release with `agentage-extension.json` and `agentage-container.json`.

- A `*.md` file or `docs/` at the top of an extension folder releases nothing, and neither does a folder named in `.github/release-hold`. A blog post does release.
- `llms.txt`, `llms-full.txt` and the sitemap of agentage.io carry the docs text. A change in `extensions/docs/` alone does not release `root`, so they get it at the next release of `root`.
- A release alone does not change a live site. A pull request in the apphosts repo (private) that changes one line installs the new version.

## For agents

```bash
cd extensions/landing && npm ci && npm run verify && npx agentage extension check
```

- Required CI check: `ci-required`. The rules and the traps are in [CLAUDE.md](CLAUDE.md) (`AGENTS.md` links to it).
- Never tag, publish or release by hand. Never edit `openapi.json` by hand: run `npx agentage extension check --write`.
- Run `extension up` only when you accept that it starts containers on ports 4280 and 4281.

## Related

- [agentage/kit](https://github.com/agentage/kit): the kit `@agentage/extension` that runs the parts.
- [agentage/examples](https://github.com/agentage/examples): the probe, an example of the same shape.
- [agentage/cli](https://github.com/agentage/cli): the `agentage` command.

## License

MIT. See [LICENSE](LICENSE).
