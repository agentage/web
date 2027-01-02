import type { HttpMethod } from '../types.js';
import type { ContractOperation, JsonSchema, OpenApi } from './contract.types.js';
import type { RefAnswer, RefBody, RefField, RefRoute, RouteScope } from './reference.types.js';
import { deref, isDescribed, sampleOf, typeText } from './schema.js';

const METHODS = ['get', 'post', 'put', 'patch', 'delete'];
const JSON_TYPE = 'application/json';

/** The scope of a route or a tool; an unknown form is refused, never guessed. */
export const verbOf = (id: string, scope: string, at: string): RouteScope => {
  const verb = scope.startsWith(`${id}:`) ? scope.slice(id.length + 1) : '';
  if (verb !== 'read' && verb !== 'write' && verb !== 'admin')
    throw new Error(`${at}: unknown scope ${scope}`);
  return verb;
};

const scopeOf = (id: string, { security }: ContractOperation, at: string): RouteScope => {
  if (!security) throw new Error(`${at}: the contract names no security`);
  if (!security.length) return 'public';
  const verbs = security.flatMap((s) => Object.values(s).flat()).map((s) => verbOf(id, s, at));
  const [verb, ...others] = new Set(verbs);
  if (!verb || others.length) throw new Error(`${at}: expected one scope`);
  return security.some((s) => !Object.keys(s).length) ? 'optional' : verb;
};

const paramsOf = (doc: OpenApi, op: ContractOperation, at: string): RefField[] =>
  (op.parameters ?? []).map((ref) => {
    const p = deref(doc, ref);
    if (!p.name || !p.in) throw new Error(`${at}: a parameter has no name or place`);
    return {
      name: p.name,
      in: p.in,
      type: typeText(doc, p.schema),
      required: p.required ?? false,
      description: p.description ?? p.schema?.description ?? '',
    };
  });

/** The properties of an object schema as rows. */
export const fieldsOf = (
  doc: Pick<OpenApi, 'components'>,
  schema: JsonSchema | undefined,
  place: string
): RefField[] => {
  const { properties = {}, required = [] } = schema ? deref(doc, schema) : {};
  return Object.entries(properties).map(([name, s]) => ({
    name,
    in: place,
    type: typeText(doc, s),
    required: required.includes(name),
    description: s.description ?? '',
  }));
};

const bodyOf = (doc: OpenApi, op: ContractOperation): RefBody | undefined => {
  if (!op.requestBody) return undefined;
  const schema = op.requestBody.content[JSON_TYPE]?.schema;
  if (!schema) return { json: false, fields: [] };
  return { json: true, fields: fieldsOf(doc, schema, 'body'), example: sampleOf(doc, schema) };
};

// An envelope whose `data` has no schema gives no example.
const exampleOf = (doc: OpenApi, schema: JsonSchema | undefined): unknown => {
  if (!isDescribed(schema)) return undefined;
  const { properties } = deref(doc, schema);
  const envelope = !!properties?.['success'];
  return envelope && !isDescribed(properties?.['data']) ? undefined : sampleOf(doc, schema);
};

const answerOf = (doc: OpenApi, op: ContractOperation, at: string): RefAnswer => {
  const good = Object.entries(op.responses).find(([status]) => status.startsWith('2'));
  if (!good) throw new Error(`${at}: the contract names no good answer`);
  const [status, { content = {} }] = good;
  const contentType = JSON_TYPE in content ? JSON_TYPE : Object.keys(content)[0];
  const example = exampleOf(doc, content[JSON_TYPE]?.schema);
  return { status, ...(contentType && { contentType }), ...(example !== undefined && { example }) };
};

type Operation = { doc: OpenApi; id: string; method: string; path: string; op: ContractOperation };

const checked = ({ id, method, path, op }: Operation, at: string): string => {
  if (!METHODS.includes(method)) throw new Error(`${at}: unknown method`);
  if (!path.startsWith(`/api/${id}/`)) throw new Error(`${at}: not a path of ${id}`);
  if (!op.summary) throw new Error(`${at}: the contract has no summary`);
  return op.summary;
};

const errorsOf = ({ responses }: ContractOperation): RefRoute['errors'] =>
  Object.entries(responses)
    .filter(([status]) => !status.startsWith('2'))
    .map(([status, { description = '' }]) => ({ status, code: description }));

const accessOf = (id: string, op: ContractOperation, at: string) => {
  const scope = scopeOf(id, op, at);
  return { scope, admin: scope === 'admin', own: op['x-agentage-admin'] === 'own' };
};

const routeOf = (o: Operation): RefRoute => {
  const { doc, id, path, op } = o;
  const method = o.method.toUpperCase();
  const at = `${method} ${path}`;
  const summary = checked(o, at);
  const body = bodyOf(doc, op);
  return {
    method: method as HttpMethod,
    path,
    summary,
    ...accessOf(id, op, at),
    pageOnly: summary.includes('PAGE_ONLY'),
    params: paramsOf(doc, op, at),
    ...(body && { body }),
    answer: answerOf(doc, op, at),
    errors: errorsOf(op),
  };
};

/** Every route of one contract. */
export const routesOf = (id: string, doc: OpenApi): RefRoute[] =>
  Object.entries(doc.paths).flatMap(([path, operations]) =>
    Object.entries(operations).map(([method, op]) => routeOf({ doc, id, method, path, op }))
  );
