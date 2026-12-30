import type { DocPage } from '../types.js';
import {
  MCPS_URL,
  MCP_ALIAS_URL,
  MCP_ENDPOINT_URL,
  MCP_MEMORY_URL,
  TOKENS_URL,
} from '../constants.js';

export const mcpsDoc: DocPage = {
  slug: 'mcps',
  title: 'MCPs',
  lede: 'The app where you choose which tools your AI clients get at the one MCP address.',
  keywords: ['MCPs app', 'MCP sources', 'turn MCP tools off', 'MCP token'],
  sections: [
    {
      id: 'sources',
      title: 'What a source is',
      blocks: [
        {
          type: 'p',
          md: `A source is a set of tools behind the one address. Today the sources are **Memory** (the \`memory_*\` tools) and **Market** (the \`market_*\` tools). You can also add [connectors](/docs/connectors): MCP servers of other companies, used with your own key. Open the [MCPs app](${MCPS_URL}) to see yours.`,
        },
      ],
    },
    {
      id: 'switches',
      title: 'Turn a source or a tool on or off',
      blocks: [
        {
          type: 'p',
          md: `Open the [Sources tab](${MCPS_URL}?tab=sources). Each source has a switch. Open a source to see its tools, each with its own switch. A change shows in your client in less than a minute. A client that keeps its tool list may need a restart.`,
        },
        {
          type: 'p',
          md: `A switch acts only for a client at \`${MCP_ENDPOINT_URL}\` that uses a token made in the MCPs app. There, a call to a tool that is off fails. A switch does not act at \`${MCP_MEMORY_URL}\` or \`${MCP_ALIAS_URL}\`. It also does not act for a token or an OAuth sign-in that has only memory rights. In these cases, every memory tool that the rights allow still runs. The switch of a [connector](/docs/connectors) acts on each call.`,
        },
        {
          type: 'p',
          md: `To make sure that a client cannot change your notes, give it only a read-only token from the [Tokens tab](${TOKENS_URL}). Remove its OAuth sign-in and revoke any token with write access that it had.`,
        },
      ],
    },
    {
      id: 'tokens',
      title: 'Tokens and their sources',
      blocks: [
        {
          type: 'p',
          md: `The [Tokens tab](${TOKENS_URL}) lists your tokens. For a new token you choose the access (read, or read and write), how long it lives and which sources it opens. A token never gets more than your account has. You can revoke a token at any time.`,
        },
        {
          type: 'p',
          md: `The sources of a new token from the MCPs app are a hard limit. A token with picked sources opens only those, at \`${MCP_ENDPOINT_URL}\`, at \`${MCP_MEMORY_URL}\`, at \`${MCP_ALIAS_URL}\` and on the [REST API](/docs/rest-api). A token for All sources opens every source that your account can open, also a [connector](/docs/connectors) that you add later.`,
        },
        {
          type: 'p',
          md: 'Pick sources in the MCPs app in a browser. The desktop app and a cli sign-in can make a token for all sources only.',
        },
        {
          type: 'p',
          md: 'An older token with picked sources shows "Limited by the view only. Make a new token for a hard limit." For Memory and Market, its pick only hides tools at the one address. Revoke it and make a new one. To remove the right to write, use a read-only token. To stop a token fully, revoke it.',
        },
      ],
    },
  ],
};
