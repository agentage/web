# What each part does

Each part is in its smallest form, with no example. [README](../README.md#what-it-serves) lists
the folders.

## app

- The page `/components`: the catalog of `@agentage/components` with three tabs (Components, Patterns, Getting started). The shell draws the top bar and the left navbar from `setPages` and `setNav`.
- The CSS is built by the kit from the classes of the bundled `@agentage/components` files; no class list is kept here.

## api

- `/robots.txt` at the host root (a root route) and at `/api/components/robots.txt`: the text of the old site, `User-agent: *` and `Disallow: /`.
