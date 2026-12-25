// Writes site/src/generated/docs.json from the docs extension, the one source of the docs text.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

// The llms routes put the deployment's docs origin where this stands.
const ORIGIN = '__DOCS_ORIGIN__';
const at = (path) => fileURLToPath(new URL(path, import.meta.url));

const load = async (contents, resolveDir, plugins = []) => {
  const stdin = { contents, resolveDir, loader: 'ts' };
  const options = { stdin, plugins, bundle: true, format: 'esm', platform: 'node', write: false };
  const { outputFiles } = await build(options);
  const code = Buffer.from(outputFiles[0].contents).toString('base64');
  return import(`data:text/javascript;base64,${code}`);
};

const site = await load(`export * from './mcp-docs.js';`, at('../site/src/lib'));
// The endpoint of agentage.io is the landing's, so both sites name one address.
const endpoint = {
  name: 'endpoint',
  setup: (b) =>
    b.onLoad({ filter: /endpoints\.json$/ }, ({ path }) => {
      const data = { ...JSON.parse(readFileSync(path, 'utf8')), mcp: site.MCP_ENDPOINT_URL };
      return { contents: JSON.stringify(data), loader: 'json' };
    }),
};
const docs = await load(
  `export { PAGES } from './registry.js'; export { docsMarkdown } from './markdown.js'; export { MCP_TOOLS } from './tool-contracts.js'; export { MCP_AUTH_NOTE, MCP_LEGACY_NOTE } from './constants.js';`,
  at('../../docs/src/lib/docs'),
  [endpoint]
);

const pages = docs.PAGES.map(({ slug, title, lede }) => ({ slug, title, lede }));
const markdown = docs
  .docsMarkdown(ORIGIN)
  .replace('\n- Auth: ', `\n- ${docs.MCP_LEGACY_NOTE}\n- Auth: `);
mkdirSync(at('../site/src/generated'), { recursive: true });
writeFileSync(
  at('../site/src/generated/docs.json'),
  `${JSON.stringify({ pages, tools: docs.MCP_TOOLS, legacyNote: docs.MCP_LEGACY_NOTE, authNote: docs.MCP_AUTH_NOTE, markdown }, null, 2)}\n`
);
