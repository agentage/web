// The REST routes, built from the contract file: never type a route, a scope or a parameter here.
import { REST_API_BASE_URL } from './constants.js';
import contract from './contracts/openapi.json' with { type: 'json' };
import { PARAM_TEXTS, type EndpointText } from './endpoint-text-parts.js';
import { ENDPOINT_TEXTS } from './endpoint-texts.js';
import type { Endpoint, EndpointArg, EndpointError, EndpointGroup, HttpMethod } from './types.js';

interface Schema {
  type?: string;
  enum?: (string | number)[];
  properties?: Record<string, Schema>;
  required?: string[];
}
type Content = Record<string, { schema: Schema }>;
export interface Operation {
  summary: string;
  security: { pat: string[] }[];
  parameters?: { name: string; in: string; required: boolean; schema: Schema }[];
  requestBody?: { content: Content };
  responses: Record<string, { description: string; content?: Content }>;
}

const PREFIX = '/api/memory';
const MEANINGS: Record<string, string> = {
  VALIDATION_ERROR: 'the input is not valid: the message says why',
  UNAUTHORIZED: 'no token, or the token is not valid',
  FORBIDDEN: 'the token may not make this call',
  NOT_FOUND: 'no such memory, note, image or token',
};

const typeOf = (s: Schema, at: string, required: boolean): string =>
  [s.enum ? s.enum.join(' | ') : (s.type ?? 'any'), at, ...(required ? ['required'] : [])].join(
    ', '
  );

const paramsOf = (op: Operation, text: EndpointText): EndpointArg[] => {
  const describe = (name: string) => {
    const description = text.params?.[name] ?? PARAM_TEXTS[name];
    if (!description) throw new Error(`no text for the parameter ${name}`);
    return description;
  };
  const body = op.requestBody?.content['application/json']?.schema;
  return [
    ...(op.parameters ?? []).map((p) => ({
      name: p.name,
      type: typeOf(p.schema, p.in, p.required),
      description: describe(p.name),
    })),
    ...Object.entries(body?.properties ?? {}).map(([name, s]) => ({
      name,
      type: typeOf(s, 'body', body?.required?.includes(name) ?? false),
      description: describe(name),
    })),
  ];
};

const errorsOf = (op: Operation, text: EndpointText): EndpointError[] => [
  ...Object.entries(op.responses)
    .filter(([status]) => Number(status) >= 400)
    .map(([status, { description: code }]) => ({ status, code, meaning: MEANINGS[code] ?? '' })),
  ...(text.errors ?? []).map(([status, code, meaning]) => ({ status, code, meaning })),
];

const successOf = (op: Operation) =>
  Object.entries(op.responses).find(([status]) => status.startsWith('2'))!;

const curlOf = (method: string, path: string, op: Operation, { sample = {} }: EndpointText) => {
  // A new account has the memory `default`; only the example that deletes names another one.
  const memory = `${method} ${path}` === 'DELETE /memories/{memory}' ? 'work' : 'default';
  const samples: Record<string, string> = { memory, path: sample.path ?? 'work%2Fplan.md' };
  const filled = path.replace(/\{(\w+)\}/g, (_, name: string) => samples[name] ?? name);
  const isFile = !successOf(op)[1].content?.['application/json'];
  return [
    `curl -s${method === 'GET' ? '' : ` -X ${method}`} -H "Authorization: Bearer $AGENTAGE_TOKEN"`,
    ...(sample.body
      ? [`-H "Content-Type: application/json"`, `-d '${JSON.stringify(sample.body)}'`]
      : []),
    ...(isFile ? ['-o memories.zip'] : []),
    `"${REST_API_BASE_URL}${filled}${sample.query ? `?${sample.query}` : ''}"`,
  ].join(' \\\n  ');
};

// Most answers are { success, data }; the contract shows the few that are not.
const bodyOf = (schema: Schema | undefined, result: object | undefined): string | undefined =>
  result &&
  JSON.stringify(
    schema?.properties?.['success'] ? { success: true, data: result } : result,
    null,
    2
  );

const endpointOf = (method: HttpMethod, path: string, op: Operation): Endpoint => {
  const text = ENDPOINT_TEXTS[`${method} ${path}`];
  if (!text) throw new Error(`endpoint-texts.ts has no text for ${method} ${path}`);
  const [status, answer] = successOf(op);
  const body = bodyOf(answer.content?.['application/json']?.schema, text.result);
  return {
    method,
    path,
    scope: op.security.flatMap((s) => s.pat).join(' '),
    summary: text.summary ?? op.summary,
    description: text.description,
    params: paramsOf(op, text),
    ...(!text.appOnly && { curl: curlOf(method, path, op, text) }),
    success: { status, ...(body && { body }) },
    errors: errorsOf(op, text),
  };
};

const ENDPOINTS: Endpoint[] = Object.entries(
  contract.paths as unknown as Record<string, Record<string, Operation>>
).flatMap(([path, methods]) =>
  Object.entries(methods).map(([method, op]) =>
    endpointOf(method.toUpperCase() as HttpMethod, path.slice(PREFIX.length), op)
  )
);

const groupOf = (e: Endpoint) => ENDPOINT_TEXTS[`${e.method} ${e.path}`]!.group;

export const API_ENDPOINTS: EndpointGroup[] = [...new Set(ENDPOINTS.map(groupOf))].map((group) => ({
  group,
  items: ENDPOINTS.filter((e) => groupOf(e) === group),
}));

/** The groups that a script can call; the page leaves out the routes of the signed-in app. */
export const SCRIPT_ENDPOINTS = API_ENDPOINTS.filter((g) => g.items.every((e) => e.curl));

// A route with no curl example refuses the tokens of a script.
export const REST_ROUTES: ReadonlyArray<readonly [string, string]> = ENDPOINTS.map((e) => [
  `${e.method} ${e.path}`,
  e.curl ? e.summary : `${e.summary} (only the signed-in memory app can call it)`,
]);
