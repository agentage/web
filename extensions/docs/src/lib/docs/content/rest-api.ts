import type { DocPage } from '../types.js';
import { MCP_AUTH_ORIGIN, MEMORY_CAP_NOTE, REST_API_BASE_URL, TOKENS_URL } from '../constants.js';
import { API_ENDPOINTS, SCRIPT_ENDPOINTS } from '../api-endpoints.js';

const LIST_MEMORIES = API_ENDPOINTS.flatMap((g) => g.items).find(
  (e) => `${e.method} ${e.path}` === 'GET /memories'
);
const FIRST_CALL = `export AGENTAGE_TOKEN="YOUR_TOKEN"\n${LIST_MEMORIES?.curl ?? ''}`;

// The REST reference: the routes come from the contract through api-endpoints.ts.
export const restApiDoc: DocPage = {
  slug: 'rest-api',
  title: 'REST API',
  lede: 'Read and write your memories over plain HTTPS, with the OAuth token of an MCP client or a personal token. No SDK.',
  keywords: [
    'REST API',
    'memories API',
    'list memories',
    'personal token',
    'OAuth 2.1 bearer',
    'agentage REST API',
  ],
  sections: [
    {
      id: 'base-url',
      title: 'Base URL',
      blocks: [
        { type: 'code', language: 'text', code: REST_API_BASE_URL },
        {
          type: 'p',
          md: `Every path on this page starts there. The routes for notes do the same work as the six [MCP tools](/docs/mcp-tools), on the same notes. The machine-readable contract is [openapi.json](${REST_API_BASE_URL}/openapi.json).`,
        },
      ],
    },
    {
      id: 'authentication',
      title: 'Authentication',
      blocks: [
        {
          type: 'p',
          md: `Make a token on the [Tokens tab](${TOKENS_URL}). Put it in place of \`YOUR_TOKEN\` and list your memories:`,
        },
        { type: 'code', language: 'bash', code: FIRST_CALL },
        { type: 'p', md: 'The answer looks like this. A new account has one memory, `default`:' },
        { type: 'code', language: 'json', code: LIST_MEMORIES?.success.body ?? '' },
        {
          type: 'p',
          md: 'Every call sends the token in the header `Authorization: Bearer <token>`. There are two kinds of token:',
        },
        {
          type: 'p',
          md: [
            `- **Personal token** - for scripts. Copy it when you make it: the Tokens tab shows it once. It lives 1, 30, 90 or 365 days, and you can revoke it at any time.`,
            `- **OAuth 2.1 token** - for apps. It is the token an MCP client gets at sign-in (PKCE, sign-in at ${MCP_AUTH_ORIGIN}).`,
          ].join('\n'),
        },
        {
          type: 'p',
          md: 'Each route needs one scope: `memory:read` or `memory:write`. A token with `memory:write` can also read. A token from the MCPs app with **read** access has the rights of `memory:read`, and one with **read and write** has the rights of `memory:write`. A token reaches only the memories of its own user.',
        },
      ],
    },
    {
      id: 'endpoints',
      title: 'Endpoints',
      blocks: [
        {
          type: 'p',
          md: 'Each route has its parameters, an example, the answer and the errors.',
        },
        { type: 'endpoints', groups: SCRIPT_ENDPOINTS },
      ],
    },
    {
      id: 'answers',
      title: 'Answers and errors',
      blocks: [
        {
          type: 'p',
          md: 'A good answer is `{ "success": true, "data": ... }`. The zip export and `GET /sync` have no such envelope. An error looks like this:',
        },
        {
          type: 'code',
          language: 'json',
          code: '{\n  "success": false,\n  "error": {\n    "code": "UNAUTHORIZED",\n    "message": "Missing token",\n    "agcid": "01a2a8b9700f76cbb94cfc24e2331390"\n  }\n}',
        },
        {
          type: 'p',
          md: 'Switch on `code`: it is stable. `message` is for people and can change. `agcid` is the id of the request: send it to us when you report a problem. An error can also have `details`.',
        },
        {
          type: 'p',
          md: [
            '- `VALIDATION_ERROR` (400) - the input is not valid.',
            '- `UNAUTHORIZED` (401) - no token, or the token is not valid.',
            '- `FORBIDDEN` (403) - the token does not have the scope.',
            '- `NOT_FOUND` (404) - no such memory or note, or it is not yours.',
            '- `CONFLICT` (409) - a limit or another write is in the way. A more exact code, such as `PENDING`, can stand in its place.',
            '- `PAYLOAD_TOO_LARGE` (413) - the request or the answer is over a size limit.',
            '- `RATE_LIMITED` (429) - too many sign-in checks or token requests. The other 429 is in plain text, see **Limits** below.',
            '- `INTERNAL` (500) - our mistake.',
            '- `UNAVAILABLE` (503) - try again after the seconds in `Retry-After`. A write with this answer was not saved.',
          ].join('\n'),
        },
      ],
    },
    {
      id: 'limits',
      title: 'Limits',
      blocks: [
        {
          type: 'p',
          md: [
            `- ${MEMORY_CAP_NOTE}`,
            '- A request body is at most 1 MB.',
            '- Calls are limited for each client address. Too many calls give a 429 in plain text. Too many sign-in checks or token requests give a 429 in the JSON error form, with the code `RATE_LIMITED`. Wait for the seconds in `Retry-After`, when the answer has it.',
            '- Two writes to one note do not lock each other: the last one stays. Use `PATCH` with `str_replace` or `append` to keep the text of others.',
          ].join('\n'),
        },
      ],
    },
  ],
};
