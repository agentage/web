import type { RefExtension, RefField, RefRoute } from './reference.types.js';

/** What a reader typed: the path and query fields by name, and the JSON body as text. */
export interface RequestValues {
  fields: Record<string, string>;
  body: string;
}

const key = (f: RefField) => `${f.in}:${f.name}`;

export const fieldValue = (values: RequestValues, f: RefField): string =>
  values.fields[key(f)] ?? '';

export const withField = (values: RequestValues, f: RefField, text: string): RequestValues => ({
  ...values,
  fields: { ...values.fields, [key(f)]: text },
});

export const startValues = ({ body }: RefRoute): RequestValues => ({
  fields: {},
  body: body?.json ? JSON.stringify(body.example, null, 2) : '',
});

/** The parameters with a field on the page; a header is only in the table. */
export const inputsOf = ({ params }: RefRoute): RefField[] =>
  params.filter((p) => p.in === 'path' || p.in === 'query');

export const missingFields = (route: RefRoute, values: RequestValues): string[] =>
  inputsOf(route)
    .filter((p) => (p.required || p.in === 'path') && !fieldValue(values, p))
    .map((p) => p.name);

/** The path with its query; a path field with no text stays as `{name}`. */
export const requestPath = (route: RefRoute, values: RequestValues): string => {
  const at = (place: string) => route.params.filter((p) => p.in === place);
  const path = at('path').reduce((text, p) => {
    const value = fieldValue(values, p);
    return value ? text.replace(`{${p.name}}`, () => encodeURIComponent(value)) : text;
  }, route.path);
  const query = at('query')
    .filter((p) => fieldValue(values, p))
    .map((p) => `${encodeURIComponent(p.name)}=${encodeURIComponent(fieldValue(values, p))}`);
  return query.length ? `${path}?${query.join('&')}` : path;
};

export const needsToken = ({ scope }: RefRoute): boolean =>
  scope !== 'public' && scope !== 'optional';

const isText = (type = '') => /json|^text\/|xml/.test(type);

const quoted = (text: string) => `'${text.replaceAll("'", `'\\''`)}'`;

/** The same call for a terminal; the token is always the name of a variable. */
export const curlOf = (
  { host }: Pick<RefExtension, 'host'>,
  route: RefRoute,
  values: RequestValues
): string => {
  const { method, body, answer } = route;
  const url = `"https://${host}${requestPath(route, values)}"`;
  return [
    `curl${method === 'GET' ? '' : ` -X ${method}`} ${url}`,
    ...(needsToken(route) ? ['-H "Authorization: Bearer $AGENTAGE_TOKEN"'] : []),
    ...(body?.json ? ['-H "Content-Type: application/json"', `-d ${quoted(values.body)}`] : []),
    ...(body && !body.json ? ['--data-binary @body'] : []),
    ...(answer.contentType && !isText(answer.contentType) ? ['-o answer'] : []),
  ].join(' \\\n  ');
};

/** True when the page can make the call: no page-only route, and no body that is a file. */
export const canTry = ({ pageOnly, body }: RefRoute): boolean => !pageOnly && (!body || body.json);
