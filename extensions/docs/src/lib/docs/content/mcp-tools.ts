import type { DocPage } from '../types.js';
import { MCP_ENDPOINT_URL, TOKENS_URL, TOOL_SCOPE_NOTE } from '../constants.js';
import { MCP_TOOL_GROUPS, MCP_TOOLS } from '../tool-contracts.js';

// The reference of the six MCP tools: the rows come from the contract through tool-contracts.ts.
export const mcpToolsDoc: DocPage = {
  slug: 'mcp-tools',
  title: 'MCP tools',
  lede: 'The six memory tools that every connected client gets. We can add a field to a tool, but we do not rename or remove one.',
  keywords: [
    'MCP tools',
    ...MCP_TOOLS.map(([name]) => name),
    'MCP tool reference',
    'agentage memory tools',
  ],
  sections: [
    {
      id: 'overview',
      title: 'The address and the limits',
      blocks: [
        { type: 'code', language: 'text', code: MCP_ENDPOINT_URL },
        {
          type: 'p',
          md: `Connect over Streamable HTTP. Sign in with OAuth 2.1, or send a token from the [Tokens tab](${TOKENS_URL}) as \`Authorization: Bearer <token>\`.`,
        },
        {
          type: 'p',
          md: '- A note has a **path**, such as `work/tasks/foo.md`, and no other id.\n- Search finds literal text. Use one distinctive keyword, not a phrase. It gives paths and snippets; `memory_read` gives the whole note.\n- `memory_list` shows two folder levels and up to 100 entries for each folder.\n- `memory_edit` cannot remove a frontmatter key. `memory_write` replaces the whole note.\n- `memory_delete` keeps the note in the history, so you can recover it.',
        },
      ],
    },
    {
      id: 'tools',
      title: 'The tools',
      blocks: [
        { type: 'p', md: TOOL_SCOPE_NOTE },
        { type: 'tools', groups: MCP_TOOL_GROUPS },
      ],
    },
    {
      id: 'addressing',
      title: 'More than one memory',
      blocks: [
        {
          type: 'p',
          md: 'An account can have more than one memory, and each memory has a name. To work in one of them, start the path with `@` and its name, as in `@work/notes/plan.md`. A path with no `@` goes to your default memory. The name is a part of the normal `path` and `folder` arguments, so the tools stay the same.',
        },
        {
          type: 'code',
          language: 'json',
          code: `memory_write { "path": "@work/notes/plan.md", "body": "..." }
memory_read  { "path": "@work/notes/plan.md" }

memory_search { "query": "roadmap", "folder": "@work" }`,
          caption:
            'These calls use a memory with the name work. The returned paths also start with @work, so you can use them in the next call.',
        },
        {
          type: 'p',
          md: '- With two or more memories, `memory_list` with no folder shows each of them as a root folder. Use it to find the names.\n- `memory_search` with no `folder` covers your default memory only.\n- `@work` alone is a whole memory, not a note. `memory_search` and `memory_list` accept it as a `folder`; `memory_read`, `memory_write`, `memory_edit` and `memory_delete` refuse it as a `path`.\n- A name has 1 to 64 characters from `A-Z a-z 0-9 _ -` and starts with a letter or a digit.',
        },
      ],
    },
  ],
};
