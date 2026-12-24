// Writes site/src/generated/docs.json from the docs extension, the one source of the docs text.
import { mkdirSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

const LIB = '../docs/src/lib/docs';
// The llms routes put the deployment's docs origin where this stands.
const ORIGIN = '__DOCS_ORIGIN__';

const { outputFiles } = await build({
  stdin: {
    contents: `export { PAGES } from './registry.js'; export { docsMarkdown } from './markdown.js'; export { MCP_TOOLS } from './constants.js';`,
    resolveDir: LIB,
    loader: 'ts',
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  write: false,
});
const code = Buffer.from(outputFiles[0].contents).toString('base64');
const {
  PAGES,
  docsMarkdown,
  MCP_TOOLS: tools,
} = await import(`data:text/javascript;base64,${code}`);
const pages = PAGES.map(({ slug, title, lede }) => ({ slug, title, lede }));
mkdirSync('site/src/generated', { recursive: true });
writeFileSync(
  'site/src/generated/docs.json',
  `${JSON.stringify({ pages, tools, markdown: docsMarkdown(ORIGIN) }, null, 2)}\n`
);
