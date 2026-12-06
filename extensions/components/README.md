# components

An agentage extension: one npm package that adds its parts to agentage. `agentage extension create` made this repo. To build it, read [Build an extension](https://github.com/agentage/kit/blob/master/docs/build-an-extension.md) and [CLAUDE.md](CLAUDE.md).

```bash
npm ci
npm run verify                  # PASS components <version>; it formats, fixes lint and writes the contract files; commit what it changed
git init -b master && git add -A && git commit -m "feat: components extension"
npx agentage extension up       # runs this folder on the local daemon at 127.0.0.1:4243, no token
```

Use `npx agentage` in this folder: it runs the cli version that `package.json` pins. `npx agentage extension down` removes the extension from the daemon. More: [docs/run-locally.md](docs/run-locally.md).

## What it serves

- app, `src/app`: the components catalog, taken from `@agentage/components/catalog`, in the docs shell at `/components`.
- pages, `src/pages`: the version page, the part that the kit needs next to an app.

What each part answers: [docs/parts.md](docs/parts.md).

## Release

A merge to master is the release. A deploy needs the rows in [CLAUDE.md](CLAUDE.md#the-deployment-row).

[MIT](LICENSE).

The `overrides` line for `@agentage/components` in `package.json` stays only while the kit pins that package to an exact peer version.
