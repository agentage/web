import { MCP_AUTH_ORIGIN, MCP_ENDPOINT_URL } from './constants.js';
import { CLIENTS } from './content/client-defs.js';

const CLIENT_NAMES = CLIENTS.map((c) => c.nav).join(', ');

/** The two drawings as text, for the markdown mirrors. */
export const DIAGRAM_TEXTS = {
  'memory-map': [
    'The parts, in words:',
    '',
    `- Your AI clients: ${CLIENT_NAMES}, and any other MCP client.`,
    `- One address for all of them: \`${MCP_ENDPOINT_URL}\`.`,
    '- Your memory behind it: notes as markdown files that you own. Every client reads and writes the same notes.',
  ].join('\n'),
  'mcp-auth-flow': [
    'The sign-in, step by step:',
    '',
    `1. Your AI asks for access at \`${MCP_ENDPOINT_URL}\` and opens the browser.`,
    `2. You sign in at ${MCP_AUTH_ORIGIN} and click **Allow**.`,
    '3. Your AI gets a token and uses it at the same address.',
  ].join('\n'),
};
