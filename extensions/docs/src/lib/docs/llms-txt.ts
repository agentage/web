import {
  CURSOR_MCP_JSON,
  DOCS_ORIGIN,
  GENERIC_TOKEN_MCP_JSON,
  MCP_ENDPOINT_URL,
  SIGN_IN_STEP,
  SITE_LLMS_TXT,
  TOKENS_URL,
  TOOL_SCOPE_NOTE,
} from './constants.js';
import { CLIENTS } from './content/client-defs.js';
import type { ClientDef } from './content/client-parts.js';
import { docMdUrl } from './doc-urls.js';
import { groupOf } from './nav.js';
import { MCP_TOOLS } from './tool-contracts.js';
import type { DocPage } from './types.js';

// The sections of llms.txt and the menu groups that fill each one.
const SECTIONS: [title: string, groups: string[]][] = [
  ['Connect', ['Get started', 'Connect to platform']],
  ['Use', ['Use your memory']],
  ['Reference', ['API']],
  ['Help', ['Help']],
];

const oneLine = (json: string): string => `\`${JSON.stringify(JSON.parse(json))}\``;

const addLine = ({ nav, action: a }: ClientDef): string =>
  `  - ${nav}: ${a.type === 'link' ? `${a.label}, ${a.href}` : `\`${a.command}\``}`;

const forAgents = (origin: string): string => `## For agents

- MCP endpoint: ${MCP_ENDPOINT_URL} (Streamable HTTP)
- The first step in each client:
${CLIENTS.map(addLine).join('\n')}
- Grok Build (Cursor) config, in the file \`~/.cursor/mcp.json\`: ${oneLine(CURSOR_MCP_JSON)}
- Config with a token, for most other clients: ${oneLine(GENERIC_TOKEN_MCP_JSON)}
- What the person must do: ${SIGN_IN_STEP}
- In Claude Code, the person types \`/mcp\`, picks agentage, signs in and clicks **Allow**. If the tools are missing after that, restart Claude Code.
- If no browser can open: the person makes a token with **read and write** access on the [Tokens tab](${TOKENS_URL}), and the client sends it as \`Authorization: Bearer <token>\`.
- How to check: call \`memory_write\` with \`{"path":"test/hello.md","body":"My AI is connected."}\`, then \`memory_read\` with \`{"path":"test/hello.md"}\`.
- Tools: ${MCP_TOOLS.map(([name]) => `\`${name}\``).join(', ')}.
- When to call them: ${TOOL_SCOPE_NOTE}
- All pages in one file: [llms-full.txt](${origin}/llms-full.txt). Short version: [docs.md](${origin}/docs.md).
- The whole project, with the site and the blog: [llms.txt of the site](${SITE_LLMS_TXT}).

Each link below is the markdown of one page. Remove \`.md\` from the address to get the HTML page. The HTML page of the overview is the start page of the same host.`;

const sectionMd = (pages: DocPage[], origin: string, [title, groups]: (typeof SECTIONS)[number]) =>
  [
    `## ${title}\n`,
    ...pages
      .filter((p) => groups.includes(groupOf(p.slug) ?? ''))
      .map((p) => `- [${p.title}](${docMdUrl(origin, p.slug)}): ${p.lede}`),
  ].join('\n');

/** llms.txt of the docs: what an agent needs to connect, then every page with its mirror. */
export const llmsTxt = (pages: DocPage[], origin: string = DOCS_ORIGIN): string =>
  [
    '# Agentage Memory',
    '> One shared markdown memory for Claude, ChatGPT, Cursor and every other AI, behind one MCP address.',
    'Your notes are plain markdown files, stored in the EU. The Obsidian plugin keeps a local copy of them, and you can export all of them at any time.',
    forAgents(origin),
    ...SECTIONS.map((s) => sectionMd(pages, origin, s)),
  ].join('\n\n') + '\n';
