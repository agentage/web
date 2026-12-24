import {
  CLIENT_GUIDES,
  DOCS_INTRO,
  DOCS_ORIGIN,
  EXAMPLE_PROMPTS,
  LIMITATIONS,
  MCP_AUTH_NOTE,
  MCP_ENDPOINT_URL,
  REST_API_BASE_URL,
  REST_AUTH_NOTE,
  REST_LIVE_ENDPOINTS,
  REST_RATE_LIMIT_PER_MIN,
  REST_VAULTS_ALIAS_NOTE,
  SITE_LLMS_TXT,
  TOOL_SCOPE_NOTE,
  CLAUDE_CODE_COMMAND,
} from './constants.js';
import { MCP_TOOLS } from './tool-contracts.js';
import { pageMarkdown } from './page-markdown.js';
import type { DocPage } from './types.js';

/** The canonical URL of a page: the overview is the origin itself, any other page `/<slug>`. */
export const docUrl = (origin: string, slug: string): string =>
  slug === '' ? origin : `${origin}/${slug}`;

/** The markdown mirror of a page: `/docs.md` for the overview, `/<slug>.md` for the others. */
export const docMdUrl = (origin: string, slug: string): string =>
  slug === '' ? `${origin}/docs.md` : `${origin}/${slug}.md`;

export function docsMarkdown(origin: string = DOCS_ORIGIN): string {
  const guides = CLIENT_GUIDES.map(({ client, steps }) => {
    // Indent continuation lines (e.g. fenced code blocks) so they stay inside
    // the numbered list item.
    const list = steps.map((s, i) => `${i + 1}. ${s.split('\n').join('\n   ')}`).join('\n');
    return `### ${client}\n\n${list}`;
  }).join('\n\n');

  const tools = MCP_TOOLS.map(([name, desc]) => `- \`${name}\`: ${desc}`).join('\n');

  const examples = EXAMPLE_PROMPTS.map(
    ({ prompt, outcome, tools: t }) => `- "${prompt}"\n  - Outcome: ${outcome} (\`${t}\`)`
  ).join('\n');

  const limitations = LIMITATIONS.map((l) => `- ${l}`).join('\n');

  const restEndpoints = REST_LIVE_ENDPOINTS.map(([sig, desc]) => `- \`${sig}\`: ${desc}`).join(
    '\n'
  );

  return `# Agentage Memory - Docs

${DOCS_INTRO}

## Connect

- MCP endpoint: \`${MCP_ENDPOINT_URL}\` (Streamable HTTP)
- Auth: ${MCP_AUTH_NOTE}

${guides}

## MCP tools

Once connected, every client gets six memory operations:

${tools}

## Example prompts

${examples}

${TOOL_SCOPE_NOTE}

## REST API

An HTTP surface at \`${REST_API_BASE_URL}\`, reads and writes over \`/v1/memories\`. Auth: ${REST_AUTH_NOTE} Rate limited to ${REST_RATE_LIMIT_PER_MIN} requests per minute per IP.

${restEndpoints}

${REST_VAULTS_ALIAS_NOTE}

Full reference: ${docUrl(origin, 'rest-api')}

## Limitations

${limitations}

HTML version: ${docUrl(origin, '')}
`;
}

/** llms.txt of the docs: what it is, how to connect, and every page with its mirror. */
export function llmsTxt(pages: DocPage[], origin: string = DOCS_ORIGIN): string {
  const tools = MCP_TOOLS.map(([name, desc]) => `  - ${name}: ${desc}`).join('\n');
  const mirrors = pages
    .map((p) => `- [${p.title}](${docMdUrl(origin, p.slug)}): ${p.lede}`)
    .join('\n');
  return `# Agentage Memory

> One shared markdown memory for Claude, ChatGPT, Cursor and every AI - a single MCP endpoint your tools read and write. Files-first, EU-private, export anytime. Owned by you.

Agentage Memory is the shared memory layer for AI tools. The canonical store is your own per-tenant database in the EU, mirrored to plain markdown files on your machine. Claude, ChatGPT, Cursor, and any MCP client connect to one endpoint and share the same memory.

## Connect

- MCP endpoint: ${MCP_ENDPOINT_URL} (Streamable HTTP)
- Auth: ${MCP_AUTH_NOTE}
- Claude Code: \`${CLAUDE_CODE_COMMAND}\`
- Other clients (Claude, ChatGPT, VS Code): add a custom connector pointing at the endpoint; see [Docs](${docUrl(origin, '')}).
- Tools exposed once connected:
${tools}

## Docs
- [Setup & MCP tools](${docUrl(origin, '')}): connect Claude, ChatGPT, Cursor, and Obsidian to one shared memory; the six memory_* MCP tools (search, read, write, edit, list, delete). Markdown: [/docs.md](${docMdUrl(origin, '')})

Per-page Markdown mirrors (append .md to any docs URL):
${mirrors}

## Key facts
- One MCP endpoint shared across every AI client; no per-tool re-pasting of context.
- Files-first: a local markdown mirror you own and can export anytime.
- EU-private: canonical store and index run on EU infrastructure.

## Site
- [llms.txt](${SITE_LLMS_TXT}): the generic file of the whole project - site pages, blog posts, and the docs.
`;
}

/** The whole docs corpus in one document: every page mirror in registry order. */
export function fullMarkdown(pages: DocPage[], origin: string = DOCS_ORIGIN): string {
  const body = pages
    .map((p) => `Source: ${docUrl(origin, p.slug)}\n\n${pageMarkdown(p).trim()}`)
    .join('\n\n---\n\n');
  return `# Agentage Memory - full docs\n\nIndex version: ${origin}/llms.txt\n\n---\n\n${body}\n`;
}

export { pageMarkdown };
