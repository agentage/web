# CLAUDE.md - extensions/vreshch

What it is, how to run it and how to publish a post: [README.md](README.md). The rules of the repo are in the [CLAUDE.md](../../CLAUDE.md) at the top.

- This site keeps its own look. It does not use `@agentage/components`: an exception that the owner accepted (2026-12-25).
- A post is in the lists when the build runs after its `publishAt`. Nothing refreshes by itself: a new list needs a new build.
- `ctx.extension.origin` is the app host, not vreshch.com. Redirect targets use the setting `publicOrigin`.
- Do not copy the `noindex` rule of `extensions/landing`: it would close vreshch.com to crawlers. The host decides about its own trial name.
- The form picks its error text by `error.code` (`contact-form.tsx`), never by the message of the api. Do not log a visitor's address or message.
- After a route change run `npm run build`, then `npx agentage extension check --write`.
- Google Analytics starts in `site/public/ga.js`, not inline: the policy of the kit refuses inline code. Browser tests import `test` from `src/pages/test-browser.ts`, which answers the tag, so no test visit is counted.
- `next/image` uses `site/image-loader.ts`. `site/scripts/images.mjs` writes the files behind it. A GIF, an SVG and an image with `unoptimized` stay as they are.
- Links on post cards and tags have `prefetch={false}`: `/blog` would load about 50 more files.
- The personal texts and the posts are the owner's. Do not change their words in a technical pull request.
