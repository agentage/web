import type { DocPage } from '../types.js';
import {
  GENERIC_MCP_JSON,
  GENERIC_TOKEN_MCP_JSON,
  MCP_ENDPOINT_URL as ENDPOINT,
  MCP_LEGACY_NOTE,
  SIGN_IN_STEP,
  TOKENS_URL,
} from '../constants.js';

// The guide for a client with no page of its own.
export const connectDoc: DocPage = {
  slug: 'connect',
  title: 'Other clients',
  lede: 'Connect any client that speaks MCP. You need one address and one sign-in in the browser.',
  keywords: [
    'connect MCP client',
    'add MCP server',
    'MCP setup',
    'OAuth MCP',
    'how to connect MCP',
    'MCP server URL',
  ],
  sections: [
    {
      id: 'basics',
      title: 'The address',
      blocks: [
        { type: 'code', language: 'text', code: ENDPOINT },
        {
          type: 'p',
          md: `Add it to your client as a new MCP server over **Streamable HTTP**. ${SIGN_IN_STEP}`,
        },
        {
          type: 'p',
          md: 'Many clients take a JSON config. The top key is `mcpServers` in most clients and `servers` in VS Code:',
        },
        { type: 'code', language: 'json', code: GENERIC_MCP_JSON },
      ],
    },
    {
      id: 'steps',
      title: 'If your client cannot sign in',
      blocks: [
        {
          type: 'p',
          md: `Use a token. Make one with **read and write** access on the [Tokens tab](${TOKENS_URL}); with **read** access, your AI cannot save notes. The tab shows the token once. Put it in the config in place of \`YOUR_TOKEN\`:`,
        },
        { type: 'code', language: 'json', code: GENERIC_TOKEN_MCP_JSON },
        { type: 'p', md: 'Do not commit a file that holds a token.' },
      ],
    },
    {
      id: 'tools',
      title: 'More about the address',
      blocks: [
        {
          type: 'p',
          md: `- The most used apps have their own page. Pick one on the [overview](/docs).\n- [MCPs](/docs/mcps): choose which tools your clients get, and make tokens.\n- [Connectors](/docs/connectors): add MCP servers of other companies with your own key.\n- [MCP server](/docs/mcp-server): how the sign-in works.\n- [MCP tools](/docs/mcp-tools): the contract of each memory tool, and the limits.\n- [Troubleshoot](/docs/troubleshoot): what to check when a client does not connect.\n\n${MCP_LEGACY_NOTE}`,
        },
      ],
    },
  ],
};
