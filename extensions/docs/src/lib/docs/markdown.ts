import { REST_ROUTES } from './api-endpoints.js';
import {
  DOCS_INTRO,
  DOCS_ORIGIN,
  EXAMPLE_PROMPTS,
  LIMITATIONS,
  MCP_AUTH_NOTE,
  MCP_ENDPOINT_URL,
  REST_API_BASE_URL,
  REST_AUTH_NOTE,
  TOOL_SCOPE_NOTE,
} from './constants.js';
import { CLIENTS } from './content/client-defs.js';
import { clientDocs, stepsOf } from './content/clients.js';
import { docMdUrl, docUrl, withMirrorLinks } from './doc-urls.js';
import { MCP_TOOLS } from './tool-contracts.js';
import { actionMd, blocksMd, pageMarkdown, sectionMd } from './page-markdown.js';
import type { DocBlock, DocPage } from './types.js';

/** The short version of the docs in one file; `HTML version:` is read by extensions/landing. */
export function docsMarkdown(origin: string = DOCS_ORIGIN): string {
  const guides = CLIENTS.map((c) =>
    [`### ${c.title}`, actionMd(c.action), withMirrorLinks(blocksMd(stepsOf(c)), origin)].join(
      '\n\n'
    )
  ).join('\n\n');

  const tools = MCP_TOOLS.map(([name, desc]) => `- \`${name}\`: ${desc}`).join('\n');

  const examples = EXAMPLE_PROMPTS.map(
    ({ prompt, outcome, tools: t }) => `- "${prompt}"\n  - Outcome: ${outcome} (${t})`
  ).join('\n');

  const limitations = LIMITATIONS.map((l) => `- ${l}`).join('\n');

  const restEndpoints = REST_ROUTES.map(([sig, desc]) => `- \`${sig}\`: ${desc}`).join('\n');

  return `# Agentage Memory - Docs

This is the short version. All pages in one file: ${origin}/llms-full.txt

${DOCS_INTRO}

## Connect

- MCP endpoint: \`${MCP_ENDPOINT_URL}\` (Streamable HTTP)
- Auth: ${MCP_AUTH_NOTE.replace(DOCS_ORIGIN, origin)}

${guides}

## MCP tools

Once connected, every client gets six memory operations:

${tools}

Full reference: ${docMdUrl(origin, 'mcp-tools')}

## Example prompts

${examples}

${TOOL_SCOPE_NOTE}

## REST API

Base URL: \`${REST_API_BASE_URL}\`. The routes below start there. Auth: ${REST_AUTH_NOTE}

${restEndpoints}

Full reference: ${docMdUrl(origin, 'rest-api')}

## Limitations

${limitations}

HTML version: ${docUrl(origin, '')}
`;
}

const AFTER_ANY_CLIENT = clientDocs[0]?.sections.filter((s) => s.id !== 'setup') ?? [];

const restLinks = (origin: string): DocBlock => ({
  type: 'p',
  md: `Each route, with its parameters, an example and its errors, is in ${docMdUrl(origin, 'rest-api')}. The contract is [openapi.json](${REST_API_BASE_URL}/openapi.json).`,
});

// The parts that every client page repeats stand once at the top, and the routes are a link.
const shortened = (page: DocPage, origin: string): DocPage => {
  const client = CLIENTS.find((c) => c.slug === page.slug);
  const isShared = (id: string) =>
    !!client && (id === 'whats-next' || (id === 'check' && !client.checkNote));
  const sections = page.sections
    .filter((s) => !isShared(s.id))
    .map((s) => ({
      ...s,
      blocks: s.blocks.map((b) => (b.type === 'endpoints' ? restLinks(origin) : b)),
    }));
  return { ...page, sections };
};

/** The docs corpus in one document: every page in the order of the menu, with no part twice. */
export function fullMarkdown(pages: DocPage[], origin: string = DOCS_ORIGIN): string {
  const body = pages
    .map(
      (p) =>
        `Source: ${docMdUrl(origin, p.slug)}\n\n${pageMarkdown(shortened(p, origin), origin).trim()}`
    )
    .join('\n\n---\n\n');
  const after = AFTER_ANY_CLIENT.map((s) => sectionMd(s)).join('\n\n');
  return `# Agentage Memory - full docs\n\nIndex version: ${origin}/llms.txt\n\nThe next two parts are the same for every client.\n\n${withMirrorLinks(after, origin)}\n\n---\n\n${body}\n`;
}
