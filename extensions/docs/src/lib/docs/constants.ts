// The facts that the pages, llms.txt, llms-full.txt and docs.md share.

import settings from './contracts/settings.json' with { type: 'json' };
import endpoints from './endpoints.json' with { type: 'json' };

export const MCP_ENDPOINT_URL = endpoints.mcp;
export const MCP_ENDPOINT = MCP_ENDPOINT_URL.replace('https://', '');

// The app that makes tokens and turns sources and tools on or off.
export const MCPS_URL = endpoints.mcps;

export const MCP_CUSTOM_URL = endpoints.mcpCustom;
export const MCP_MEMORY_URL = endpoints.mcpMemory;
export const MCP_ALIAS_URL = endpoints.mcpAlias;
export const MCP_LEGACY_NOTE = `The older addresses \`${endpoints.mcpMemory}\` and \`${endpoints.mcpAlias}\` still work, for Memory only.`;

// OAuth AS host the client opens on first connect (fixed service, same in every
// environment - not derived from the landing site's FQDN).
export const MCP_AUTH_ORIGIN = 'auth.agentage.io';

export const TOKENS_URL = `${MCPS_URL}?tab=tokens`;
export const MCP_AUTH_NOTE = `OAuth 2.1 with PKCE and dynamic client registration - sign in once in the browser and allow the client on the consent page; it then gets every source that is on, but no [connector](${endpoints.docs}/connectors.md). A client that asks only for Memory gets Memory. You can also send a token from the [MCPs app](${MCPS_URL}) as a bearer header.`;

export const REST_API_BASE_URL = endpoints.api;
export const REST_AUTH_NOTE = `a bearer token - the OAuth token of an MCP client, or a personal token that you make on the [Tokens tab](${TOKENS_URL}) of the MCPs app. \`memory:read\` reads; \`memory:write\` reads and writes. On the Tokens tab, **read** gives the rights of \`memory:read\`, and **read and write** gives the rights of \`memory:write\`.`;

/** The default limit of memories for one account (the `cap` setting of the Memory extension). */
export const MEMORY_CAP = settings.cap;
export const MEMORY_CAP_NOTE = `An account starts with one memory, and a memory holds many notes. You can add more memories, for example one for work and one for home, up to ${MEMORY_CAP} in one account.`;

/** What a switch of the MCPs app acts on: the host reads the switches for each of these callers. */
export const SWITCH_NOTE =
  'A switch acts at the one address, for a sign-in in the browser and for a token from the MCPs app. It does not act for a token or a sign-in that has only memory rights.';

// One-line positioning, shared by the docs page header + the markdown mirrors. Leads with
// the differentiator: cross-vendor (names the clients) + files-first ownership.
export const DOCS_INTRO =
  'Connect any MCP client to one shared markdown memory through a single endpoint. Sign in with OAuth and Claude, ChatGPT, Cursor, and your other AI tools read and write the same notes - plain markdown you own and can export anytime.';

/** The one rule for when an agent calls the tools; the pages, docs.md and llms.txt all use it. */
export const TOOL_SCOPE_NOTE =
  'An agent calls the memory tools in three cases: the user asks about their notes or earlier work, the user asks it to remember something, or the user states a fact, a preference or a decision that they will want later. Other questions, such as general facts or math, do not need the tools.';

export const EXAMPLE_PROMPTS: ReadonlyArray<{
  prompt: string;
  outcome: string;
  tools: string;
}> = [
  {
    prompt: 'Search my memory for "postgres" and read the top result.',
    outcome:
      'Ranks notes mentioning postgres by match count, then returns the top note in full (frontmatter + markdown body).',
    tools: '`memory_search`, then `memory_read`',
  },
  {
    prompt: 'Save a note at projects/acme/stack.md: we use Postgres for full-text search.',
    outcome:
      'Creates (or fully replaces) that note. It persists server-side and is readable from every AI you connect to the same account.',
    tools: '`memory_write`',
  },
  {
    prompt: 'List everything under projects/ and tag the roadmap note as launched.',
    outcome:
      'Shows the folder tree under projects/ (subfolders with file counts + notes), then shallow-merges a launched tag into the roadmap note frontmatter without rewriting the body.',
    tools: '`memory_list`, then `memory_edit`',
  },
];

export const LIMITATIONS: readonly string[] = [
  'Notes are plain markdown addressed by path (e.g. work/tasks/foo.md), not by title or ID.',
  'Search is literal keyword/substring matching - not semantic or vector search; search one distinctive keyword, not a phrase.',
  'search returns ranked paths + snippets, never full bodies - use read for the whole note.',
  'list shows the folder tree two levels deep, up to 100 entries per folder - call it again with a subfolder to browse deeper.',
  'edit shallow-merges top-level frontmatter keys and cannot remove a key; use write to fully replace a note.',
  'delete is a recoverable soft-delete (kept in history), not a hard wipe.',
  `${MEMORY_CAP_NOTE} Connect the same account in each client to share them. Data is stored in the EU and exportable anytime.`,
];

export const CLAUDE_CODE_COMMAND = `claude mcp add --transport http --scope user agentage ${MCP_ENDPOINT_URL}`;
export const CLAUDE_CODE_TOKEN_COMMAND = `${CLAUDE_CODE_COMMAND} --header "Authorization: Bearer <token>"`;
export const COPILOT_COMMAND = `copilot mcp add --transport http agentage ${MCP_ENDPOINT_URL}`;

export const VSCODE_COMMAND = `code --add-mcp '${JSON.stringify({ name: 'agentage', type: 'http', url: MCP_ENDPOINT_URL })}'`;

/** What the person does in the browser; the last step of every client that signs in. */
export const SIGN_IN_STEP =
  'Sign in on the page that opens. A first sign-in creates your account. Click **Allow**.';

/** Two prompts that prove a connection: the second one goes into a new chat. */
export const CHECK_SAVE = 'Save to my Agentage memory: I like window seats on trains.';
export const CHECK_ASK = 'What does my Agentage memory say about trains?';

const server = { type: 'http', url: MCP_ENDPOINT_URL };
const bearer = { headers: { Authorization: 'Bearer YOUR_TOKEN' } };
const configOf = (key: string, entry: object): string =>
  JSON.stringify({ [key]: { agentage: entry } }, null, 2);

export const GENERIC_MCP_JSON = configOf('mcpServers', server);
export const GENERIC_TOKEN_MCP_JSON = configOf('mcpServers', {
  ...server,
  ...bearer,
});
export const CLAUDE_CODE_MCP_JSON = GENERIC_MCP_JSON;
export const VSCODE_MCP_JSON = configOf('servers', server);
export const CURSOR_MCP_JSON = configOf('mcpServers', { url: MCP_ENDPOINT_URL });

export const COPILOT_IDE_JSON = configOf('servers', { url: MCP_ENDPOINT_URL, requestInit: bearer });
export const COPILOT_SECRET = 'COPILOT_MCP_AGENTAGE';
export const COPILOT_AGENT_JSON = configOf('mcpServers', {
  ...server,
  tools: ['memory_search', 'memory_read', 'memory_list'],
  headers: { Authorization: `$${COPILOT_SECRET}` },
});

export const CHATGPT_PLUGINS_URL = 'https://chatgpt.com/plugins';
/** The launcher of GitHub opens the desktop app, or a fallback page when it cannot. */
export const COPILOT_APP_URL = `https://github.com/copilot/app/launch?open=${encodeURIComponent('ghapp://')}`;
export const GROK_CONNECTORS_URL = 'https://grok.com/connectors';
export const CLAUDE_CONNECTORS_URL = 'https://claude.ai/customize/connectors';

// One-click links: they fill in the server, then the user confirms and signs in.
export const CLAUDE_ADD_URL = `${CLAUDE_CONNECTORS_URL}?modal=add-custom-connector&connectorName=agentage&connectorUrl=${encodeURIComponent(MCP_ENDPOINT_URL)}`;

export const VSCODE_ADD_URL = `vscode:mcp/install?${encodeURIComponent(
  JSON.stringify({ name: 'agentage', type: 'http', url: MCP_ENDPOINT_URL })
)}`;

// Cursor takes the server config as base64 JSON, encoded again for the address.
const CURSOR_CONFIG = encodeURIComponent(btoa(JSON.stringify({ url: MCP_ENDPOINT_URL })));
export const CURSOR_ADD_URL = `cursor://anysphere.cursor-deeplink/mcp/install?name=agentage&config=${CURSOR_CONFIG}`;

export const DASHBOARD_URL = endpoints.dashboard;
export const PRIVACY_URL = endpoints.privacy;
export const TERMS_URL = endpoints.terms;
export const DOCS_ORIGIN = endpoints.docs;
// The generic llms.txt of the whole project (site, blog, docs), not a docs file.
export const SITE_LLMS_TXT = endpoints.site;
export const CONTACT_EMAIL = 'support@agentage.io';
