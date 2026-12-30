import type { DocPage } from '../types.js';
import {
  MCP_AUTH_ORIGIN,
  MCP_ENDPOINT_URL as ENDPOINT,
  MCP_LEGACY_NOTE,
  MCPS_URL,
} from '../constants.js';
import { clientLinksMd } from './clients.js';

// Generic "connect any MCP client / agent" guide - vendor-neutral, for clients
// without a dedicated page. Endpoint + auth facts come from lib/mcp-docs.
export const connectDoc: DocPage = {
  slug: 'connect',
  title: 'Connect any MCP client',
  lede: 'One address for all your agentage MCP tools. Make a token in the MCPs app, or sign in with OAuth.',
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
      title: 'What you need',
      blocks: [
        {
          type: 'p',
          md: 'Any client that speaks the **Model Context Protocol** over **Streamable HTTP** can connect to one address:',
        },
        { type: 'code', language: 'text', code: ENDPOINT },
        {
          type: 'p',
          md: `A token for All sources gives your client the tools of every source that is on for you. A token with picked sources opens only those. Today the sources are **Memory** and **Market**, and you can add [connectors](/docs/connectors). The [MCPs app](${MCPS_URL}) has the address, your tokens and a client config. See [MCPs](/docs/mcps).`,
        },
        { type: 'p', md: MCP_LEGACY_NOTE },
      ],
    },
    {
      id: 'steps',
      title: 'Connect with the MCPs app',
      blocks: [
        {
          type: 'steps',
          steps: [
            {
              title: 'Open the MCPs app',
              body: `Open [MCPs](${MCPS_URL}?tab=connect), sign in and go to the **Connect** tab.`,
            },
            {
              title: 'Pick your client and make a token',
              body: 'The page shows the token once, inside a config that is ready to copy.',
            },
            {
              title: 'Add the config to your client',
              body: 'Save it in your user settings. Do not commit a file that holds a token.',
            },
            {
              title: 'Verify',
              body: 'Ask the agent to write a note and read it back (`memory_write` then `memory_read`). The same account in every client shares one memory.',
            },
          ],
        },
      ],
    },
    {
      id: 'config',
      title: 'Generic config',
      blocks: [
        {
          type: 'p',
          md: 'Most clients accept a JSON MCP config. The top-level key is `mcpServers` for most clients and `servers` for VS Code:',
        },
        {
          type: 'code',
          language: 'json',
          code: `{
  "mcpServers": {
    "agentage": {
      "type": "http",
      "url": "${ENDPOINT}",
      "headers": {
        "Authorization": "Bearer YOUR_TOKEN"
      }
    }
  }
}`,
        },
      ],
    },
    {
      id: 'oauth',
      title: 'Sign in with OAuth',
      blocks: [
        {
          type: 'p',
          md: `A client can also sign in by itself. Add the address with no token. The client registers itself (OAuth 2.1 with PKCE and dynamic client registration) and opens a browser to **${MCP_AUTH_ORIGIN}**. Sign in there and allow the client on the consent page.`,
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'What a sign-in gets',
          md: 'After you allow it, the client gets every source that is on, but no [connector](/docs/connectors), and stays signed in. A client that asks only for Memory gets Memory.',
        },
      ],
    },
    {
      id: 'known-clients',
      title: 'One-click for known clients',
      blocks: [
        {
          type: 'p',
          md: `Using one of these? The dedicated page has a one-click install plus the exact config:\n\n${clientLinksMd}`,
        },
      ],
    },
    {
      id: 'tools',
      title: 'Tools & limits',
      blocks: [
        {
          type: 'callout',
          variant: 'info',
          md: 'Memory gives every client the same six `memory_*` tools (search / read / list / write / edit / delete). See the [MCP server](/docs/mcp-server) page for the full tool reference and limitations.',
        },
      ],
    },
  ],
};
