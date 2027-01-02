import { MCP_ENDPOINT_URL as ENDPOINT, SIGN_IN_STEP, TOKENS_URL } from '../constants.js';
import type { DocPage } from '../types.js';

// The address and how the sign-in works; the steps of each client are on its own page.
export const mcpServerDoc: DocPage = {
  slug: 'mcp-server',
  title: 'MCP server',
  lede: 'One address for every AI client, over the Model Context Protocol (MCP).',
  keywords: [
    'MCP server',
    'MCP endpoint',
    'Streamable HTTP MCP',
    'OAuth 2.1 MCP',
    'memory tools',
    'memory_search',
  ],
  sections: [
    {
      id: 'endpoint',
      title: 'The address',
      blocks: [
        { type: 'code', language: 'text', code: ENDPOINT },
        { type: 'p', md: 'The transport is **Streamable HTTP**.' },
      ],
    },
    {
      id: 'sign-in',
      title: 'How the sign-in works',
      blocks: [
        {
          type: 'p',
          md: `Your client finds the sign-in page by itself and opens it. ${SIGN_IN_STEP} There is no key to copy.`,
        },
        { type: 'diagram', name: 'mcp-auth-flow' },
        {
          type: 'p',
          md: `For developers: this is OAuth 2.1 with PKCE and dynamic client registration. The client gets every source that is on, but no [connector](/docs/connectors). A client that asks only for Memory gets Memory. You can also send a token from the [Tokens tab](${TOKENS_URL}) as a bearer header; a token for all sources opens your connectors too.`,
        },
      ],
    },
    {
      id: 'more',
      title: 'What is next',
      blocks: [
        {
          type: 'p',
          md: '- [Other clients](/docs/connect): add the address to any client.\n- [MCP tools](/docs/mcp-tools): the contract of each memory tool, and the limits.',
        },
      ],
    },
  ],
};
