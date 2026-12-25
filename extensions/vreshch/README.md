# vreshch

The extension `vreshch`: [vreshch.com](https://vreshch.com), a personal site and blog. The pages part serves a static Next.js export, and the api part sends the messages of the contact form.

## Quick start

You need Node 22 or newer and npm 10 or newer. Run the commands in this folder.

```bash
npm ci
npm run verify                  # type-check, lint, format, build, tests with coverage
npx agentage extension check    # PASS vreshch <version> conforms
cd site && npm run dev          # the site alone, with reload, on localhost:3000
```

```bash
mkdir -p .agentage && cp secrets.example.json .agentage/secrets.json   # resend "off" sends no mail
npx agentage extension up --docker                                     # needs Docker
```

This serves the built site on `localhost:4280`, and `npm run test:e2e` tests it in a browser. `npx agentage extension down` removes the containers.

## Where things are

| Path                      | What                                                                        |
| ------------------------- | --------------------------------------------------------------------------- |
| `site/`                   | the Next.js site, with its own `package.json` and lockfile                  |
| `site/src/content/blog/`  | the posts, one folder for each, with `article.md`                           |
| `site/public/blog/`       | the images of the posts                                                     |
| `site/scripts/images.mjs` | writes each image in the sizes that the pages name                          |
| `scripts/export-site.mjs` | builds the site into `dist/pages/site/`                                     |
| `src/pages/`              | serves the files; answers the old addresses and a slash at the end with 308 |
| `src/api/`                | `POST /api/vreshch/contact`, 5 messages in 10 minutes from one address      |
| `openapi.json`            | the contract of the api; generated, never edit by hand                      |

## Contact mail

The api sends with the secret `resend`, from the setting `contactFrom` to the setting `contactTo`. The host gives all three. With the secret `off` or an empty setting the api answers 503, and the form asks the visitor to write a mail. Tests never send a mail.

## Publish a post

1. Make `site/src/content/blog/<slug>/article.md` with the front matter of an existing post. Quote the dates.
2. Put its images in `site/public/blog/<slug>/images/`. `python3 scripts/share-images.py <slug>` in `site/` writes the share image `og.png` there (needs Pillow). With no `og.png`, the cover is the share image.
3. Open a pull request. The merge releases a new version of the site.

**To schedule a post**, use two merges. Add the post with a future `publishAt`: its own address answers, and no list, feed or sitemap has it. On the day, remove the `publishAt` line and merge again.
