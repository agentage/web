import { UPDATED, type EndpointText } from './endpoint-text-parts.js';

const TOKEN = {
  id: 'tok_0123456789abcdef0123',
  label: 'Backup script',
  scopes: ['memory:read'],
  createdAt: UPDATED,
  expiresAt: '2027-03-20T09:30:00+00:00',
};
const APP_ONLY = 'Only the signed-in app can call this route. A personal token gets 403.';

/** The routes of the personal tokens: only the signed-in app can call them. */
export const TOKEN_ENDPOINT_TEXTS: Record<string, EndpointText> = {
  'GET /tokens': {
    group: 'Tokens',
    description: `Lists your personal tokens with their first and last call. ${APP_ONLY}`,
    appOnly: true,
    result: { tokens: [{ ...TOKEN, firstCall: UPDATED, lastCall: UPDATED }] },
  },
  'POST /tokens': {
    group: 'Tokens',
    description: `Makes a personal token. The answer shows it once. ${APP_ONLY}`,
    params: {
      label: 'A name for the token, 1-64 characters.',
      scope: 'What the token may do. `memory:write` also reads.',
      days: 'How many days the token lives: 1, 30, 90 or 365.',
    },
    appOnly: true,
    result: { ...TOKEN, token: '<the token>' },
    errors: [
      ['409', 'CONFLICT_ACTIVE', 'too many active tokens: revoke one'],
      [
        '409',
        'CONFLICT_TOTAL',
        'too many tokens before their end date: the message says when one ends',
      ],
    ],
  },
  'GET /tokens/calls': {
    group: 'Tokens',
    description: `The first and last call of each token, by id. ${APP_ONLY}`,
    appOnly: true,
    result: { calls: [{ id: TOKEN.id, firstCall: UPDATED, lastCall: UPDATED }] },
  },
  'DELETE /tokens/{id}': {
    group: 'Tokens',
    description: `Ends a token. ${APP_ONLY}`,
    appOnly: true,
    result: { id: TOKEN.id, revoked: true },
  },
};
