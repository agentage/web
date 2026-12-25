import type { DocPage } from '../types.js';
import { MCPS_URL } from '../constants.js';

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
          md: `A source is a set of tools behind the one address. Today the sources are **Memory** (the \`memory_*\` tools) and **Market** (the \`market_*\` tools). Open the [MCPs app](${MCPS_URL}) to see yours.`,
        },
      ],
    },
    {
      id: 'switches',
      title: 'Turn a source or a tool on or off',
      blocks: [
        {
          type: 'p',
          md: `Open the [Sources tab](${MCPS_URL}?tab=sources). Each source has a switch. Open a source to see its tools, each with its own switch. A change shows in your client in less than a minute. A call to a tool that is off fails. A client that keeps its tool list may need a restart.`,
        },
      ],
    },
    {
      id: 'tokens',
      title: 'Tokens and their sources',
      blocks: [
        {
          type: 'p',
          md: `The [Tokens tab](${MCPS_URL}?tab=tokens) lists your tokens. For a new token you choose the access (read, or read and write), how long it lives and which sources it shows. A token never gets more than your account has. You can revoke a token at any time.`,
        },
      ],
    },
  ],
};
