import type { DocSection } from '../types.js';
import type { RefExtension, RefField, RefRoute } from './reference.types.js';
import { needsToken } from './request.js';

/** What a call of the route needs, as one line of markdown. */
export const needsText = (id: string, { scope, own, pageOnly }: RefRoute): string => {
  if (pageOnly)
    return `The signed-in page of the app, with \`${id}:${scope}\`. A call with a token gets 403.`;
  if (scope === 'public') return 'No token.';
  if (scope === 'optional') return `No token, or a token with \`${id}:read\`.`;
  const token = `A token with \`${id}:${scope}\``;
  if (scope === 'read') return `${token}. A token with write or admin also passes.`;
  if (scope === 'write') return `${token}. A token with admin also passes.`;
  return own
    ? `${token} only. The admin session does not pass.`
    : `${token}, or the session of an admin.`;
};

/** The scopes that the routes of an extension ask for. */
export const scopesOf = ({ id, routes }: RefExtension): string[] => [
  ...new Set(routes.filter(needsToken).map((r) => `${id}:${r.scope}`)),
];

export const fieldType = ({ in: place, type, required }: RefField): string =>
  [type, ...(place === 'input' ? [] : [place]), ...(required ? ['required'] : [])].join(', ');

export const countText = (count: number, noun: string): string =>
  `${count} ${noun}${count === 1 ? '' : 's'}`;

export const summaryText = ({ routes, tools }: RefExtension): string =>
  [
    countText(routes.length, 'route'),
    ...(tools.length ? [countText(tools.length, 'tool')] : []),
  ].join(', ');

export const AUTH_SECTION: DocSection = {
  id: 'authentication',
  title: 'Authentication',
  blocks: [
    {
      type: 'p',
      md: 'Send a token as a bearer header on every call. A public route needs no token.',
    },
    { type: 'code', language: 'text', code: 'Authorization: Bearer <token>' },
    {
      type: 'p',
      md: [
        '- Each route needs one scope of its extension: `<id>:read`, `<id>:write` or `<id>:admin`.',
        '- A higher scope opens the lower ones: a token with write also reads.',
        '- The [REST API](/docs/rest-api) page says how to make a token for Memory.',
      ].join('\n'),
    },
  ],
};

export const TRY_SECTION: DocSection = {
  id: 'try-it',
  title: 'Try a route from the page',
  blocks: [
    {
      type: 'steps',
      steps: [
        { title: 'Open the page of an extension and select a route.' },
        { title: 'Fill the fields. The cURL call follows what you type.' },
        {
          title: 'Select Send.',
          body: 'The call uses your session, so you do not copy a token. The page shows the real answer.',
        },
      ],
    },
    {
      type: 'p',
      md: 'A call that writes or deletes asks you to confirm first, because it changes your real data.',
    },
  ],
};
