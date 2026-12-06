# CLAUDE.md - extensions/docs of agentage/web

For an agent that changes this folder. What it is: [README.md](README.md). The kit rules:
[Build an extension](https://github.com/agentage/kit/blob/master/docs/build-an-extension.md).

The folder is being moved here in small steps; the full rules arrive with the last one.

## Source of the content

The pages are a one-to-one port of the LIVE docs at https://docs.agentage.io (source repo
`agentage/landing`, archived, `packages/landing/src/docs`), checked against the live
`/docs/<slug>.md` mirrors by the fixtures in `src/lib/docs/fixtures` (captured 2026-12-06): the 12 page mirrors and `/docs.md` have no difference. The copy under `extensions/landing/site/src/docs` in this repo is older, is
not the source, and is removed in the clean-up after the docs host goes live. A reviewer must not
compare with it.

## Public endpoints

Public endpoints shown in the docs text are content data in `src/lib/docs/endpoints.json`. Part code
never calls them; the kit sealing rule covers code files.
