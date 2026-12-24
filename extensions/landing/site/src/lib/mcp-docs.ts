// The connect facts of the home page and llms.txt. The docs text itself is in extensions/docs.
export const MCP_ENDPOINT = 'platform.agentage.io/mcp/memory';
export const MCP_ENDPOINT_URL = `https://${MCP_ENDPOINT}`;

// The old address is a live alias of the endpoint.
export const MCP_LEGACY_NOTE = `The earlier address https://memory.agentage.io/mcp still works as an alias.`;

export const MCP_AUTH_NOTE =
  'OAuth 2.1 with PKCE and dynamic client registration - sign in once in the browser. A client with no browser sign-in sends a personal token from the [connect page](https://platform.agentage.io/memory/connect) as a bearer header.';

export const CLAUDE_CODE_COMMAND = `claude mcp add --transport http agentage-memory ${MCP_ENDPOINT_URL}`;

export const CHATGPT_CONNECTORS_URL = 'https://chatgpt.com/#settings/Connectors';

export const VSCODE_MCP_JSON = `{
  "servers": {
    "agentage-memory": {
      "type": "http",
      "url": "${MCP_ENDPOINT_URL}"
    }
  }
}`;

// One-click "Add to <client>" deeplinks - prefill the server, then the user
// confirms and signs in (one step shorter than the manual paste).
export const CLAUDE_ADD_URL = `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=${encodeURIComponent(
  'Agentage Memory'
)}&connectorUrl=${encodeURIComponent(MCP_ENDPOINT_URL)}`;

export const VSCODE_ADD_URL = `vscode:mcp/install?${encodeURIComponent(
  JSON.stringify({ name: 'agentage-memory', type: 'http', url: MCP_ENDPOINT_URL })
)}`;

// Cursor encodes the server config as base64 JSON in its deeplink.
const CURSOR_CONFIG_B64 =
  typeof Buffer !== 'undefined'
    ? Buffer.from(JSON.stringify({ url: MCP_ENDPOINT_URL })).toString('base64')
    : btoa(JSON.stringify({ url: MCP_ENDPOINT_URL }));
export const CURSOR_ADD_URL = `cursor://anysphere.cursor-deeplink/mcp/install?name=agentage-memory&config=${CURSOR_CONFIG_B64}`;
