// Single source of truth for "how to connect" content, shared by the docs
// page, llms.txt, llms-full.txt, and the /docs.md mirror.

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
export const MCP_AUTH_NOTE = `OAuth 2.1 with PKCE and dynamic client registration - sign in once in the browser and allow the client on the consent page; it then gets every source that is on, but no [connector](${endpoints.docs}/connectors). A client that asks only for Memory gets Memory. You can also send a token from the [MCPs app](${MCPS_URL}) as a bearer header.`;

export const REST_API_BASE_URL = endpoints.api;
export const REST_AUTH_NOTE = `a bearer token - the OAuth token of an MCP client, or a personal token that you make on the [Tokens tab](${TOKENS_URL}) of the MCPs app. \`memory:read\` reads; \`memory:write\` reads and writes. On the Tokens tab, **read** gives the rights of \`memory:read\`, and **read and write** gives the rights of \`memory:write\`.`;

/** The default limit of memories for one account (the `cap` setting of the Memory extension). */
export const MEMORY_CAP = settings.cap;

// One-line positioning, shared by the docs page header + the markdown mirrors. Leads with
// the differentiator: cross-vendor (names the clients) + files-first ownership.
export const DOCS_INTRO =
  'Connect any MCP client to one shared markdown memory through a single endpoint. Sign in with OAuth and Claude, ChatGPT, Cursor, and your other AI tools read and write the same notes - plain markdown you own and can export anytime.';

// What the tools do NOT do: they fire only on memory-relevant requests, never on ordinary
// questions. Documents the negative behavior reviewers probe (no spurious tool calls).
export const TOOL_SCOPE_NOTE =
  'The memory tools run only when your request is about your notes - everyday questions like facts, math, or writing are answered normally, without touching your memory.';

export const EXAMPLE_PROMPTS: ReadonlyArray<{
  prompt: string;
  outcome: string;
  tools: string;
}> = [
  {
    prompt: 'Search my memory for "postgres" and read the top result.',
    outcome:
      'Ranks notes mentioning postgres by match count, then returns the top note in full (frontmatter + markdown body).',
    tools: 'memory_search -> memory_read',
  },
  {
    prompt: 'Save a note at projects/acme/stack.md: we use Postgres for full-text search.',
    outcome:
      'Creates (or fully replaces) that note. It persists server-side and is readable from every AI you connect to the same account.',
    tools: 'memory_write',
  },
  {
    prompt: 'List everything under projects/ and tag the roadmap note as launched.',
    outcome:
      'Shows the folder tree under projects/ (subfolders with file counts + notes), then shallow-merges a launched tag into the roadmap note frontmatter without rewriting the body.',
    tools: 'memory_list -> memory_edit',
  },
];

export const LIMITATIONS: readonly string[] = [
  'Notes are plain markdown addressed by path (e.g. work/tasks/foo.md), not by title or ID.',
  'Search is literal keyword/substring matching - not semantic or vector search; search one distinctive keyword, not a phrase.',
  'search returns ranked paths + snippets, never full bodies - use read for the whole note.',
  'list shows the folder tree two levels deep, up to 100 entries per folder - call it again with a subfolder to browse deeper.',
  'edit shallow-merges top-level frontmatter keys and cannot remove a key; use write to fully replace a note.',
  'delete is a recoverable soft-delete (kept in history), not a hard wipe.',
  `An account holds up to ${MEMORY_CAP} memories; connect the same account in each client to share them. Data is stored in the EU and exportable anytime.`,
];

export const CLAUDE_CODE_COMMAND = `claude mcp add --transport http agentage ${MCP_ENDPOINT_URL}`;

// Project-scoped .mcp.json variant (checked into the repo root). Same shape as
// the generic MCP config; Claude Code accepts `type: http` here.
export const CLAUDE_CODE_MCP_JSON = `{
  "mcpServers": {
    "agentage": {
      "type": "http",
      "url": "${MCP_ENDPOINT_URL}"
    }
  }
}`;

export const CLAUDE_CONNECTORS_URL =
  'https://claude.ai/customize/connectors?modal=add-custom-connector';
export const CHATGPT_CONNECTORS_URL = 'https://chatgpt.com/#settings/Connectors';

export const VSCODE_MCP_JSON = `{
  "servers": {
    "agentage": {
      "type": "http",
      "url": "${MCP_ENDPOINT_URL}"
    }
  }
}`;

// Cursor's ~/.cursor/mcp.json - the mcpServers map, url only (no type needed).
export const CURSOR_MCP_JSON = `{
  "mcpServers": {
    "agentage": {
      "url": "${MCP_ENDPOINT_URL}"
    }
  }
}`;

// One-click "Add to <client>" deeplinks - prefill the server, then the user
// confirms and signs in (one step shorter than the manual paste).
export const CLAUDE_ADD_URL = `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=${encodeURIComponent(
  'agentage'
)}&connectorUrl=${encodeURIComponent(MCP_ENDPOINT_URL)}`;

export const VSCODE_ADD_URL = `vscode:mcp/install?${encodeURIComponent(
  JSON.stringify({ name: 'agentage', type: 'http', url: MCP_ENDPOINT_URL })
)}`;

// Cursor encodes the server config as base64 JSON in its deeplink.
const CURSOR_CONFIG_B64 = btoa(JSON.stringify({ url: MCP_ENDPOINT_URL }));
export const CURSOR_ADD_URL = `cursor://anysphere.cursor-deeplink/mcp/install?name=agentage&config=${CURSOR_CONFIG_B64}`;

export const CLIENT_GUIDES: ReadonlyArray<{
  client: string;
  steps: readonly string[];
}> = [
  {
    client: 'Claude Code',
    steps: [
      `Run \`${CLAUDE_CODE_COMMAND}\``,
      'Run `/mcp` and complete the OAuth sign-in.',
      'A connector you add in Claude.ai also syncs here automatically.',
    ],
  },
  {
    client: 'Claude (claude.ai & Desktop)',
    steps: [
      `One-click: [Add to Claude](${CLAUDE_ADD_URL}) - opens with the server prefilled; review, confirm, and sign in when Claude asks. Allow it on the consent page.`,
      `Or manually: Settings > Connectors > Add custom connector, paste \`${MCP_ENDPOINT_URL}\`.`,
    ],
  },
  {
    client: 'VS Code',
    steps: [
      `One-click: [Install in VS Code](${VSCODE_ADD_URL}).`,
      'Or add the server to `.vscode/mcp.json` (or run the `MCP: Add Server` command):',
      `\`\`\`json\n${VSCODE_MCP_JSON}\n\`\`\``,
      'VS Code opens the browser for the OAuth sign-in on first use.',
    ],
  },
  {
    client: 'Cursor',
    steps: [
      `One-click: [Add to Cursor](${CURSOR_ADD_URL}), then sign in when prompted.`,
      'Or add the server to `~/.cursor/mcp.json`:',
      `\`\`\`json\n${CURSOR_MCP_JSON}\n\`\`\``,
    ],
  },
  {
    client: 'ChatGPT',
    steps: [
      `Open [Settings > Apps & Connectors](${CHATGPT_CONNECTORS_URL}) > Advanced settings > enable Developer Mode > Create (paid plans, not Free; ChatGPT has no one-click link, so add it by hand).`,
      `Paste \`${MCP_ENDPOINT_URL}\`, sign in when ChatGPT asks, and allow it on the consent page.`,
    ],
  },
];

export const DASHBOARD_URL = endpoints.dashboard;
export const DOCS_ORIGIN = endpoints.docs;
// The generic llms.txt of the whole project (site, blog, docs), not a docs file.
export const SITE_LLMS_TXT = endpoints.site;
export const CONTACT_EMAIL = 'support@agentage.io';
