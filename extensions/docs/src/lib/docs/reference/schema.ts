import type { JsonSchema, OpenApi } from './contract.types.js';

type Doc = Pick<OpenApi, 'components'>;

const MAX_DEPTH = 6;
const MAX_ENUM = 6;

/** Follows `#/a/b` references of one document; an unknown one is an error of the contract. */
export const deref = <T extends { $ref?: string }>(doc: Doc, value: T): T => {
  if (!value.$ref) return value;
  const keys = value.$ref.replace(/^#\//, '').split('/');
  const found = keys.reduce<unknown>(
    (o, k) => (o as Record<string, unknown> | undefined)?.[k],
    doc
  );
  if (!found) throw new Error(`the contract has no ${value.$ref}`);
  return deref(doc, found as T);
};

const typesOf = (s: JsonSchema): string[] => {
  const types = [s.type ?? (s.properties ? 'object' : [])].flat();
  return types.filter((t) => t !== 'null');
};

const alternatives = (doc: Doc, s: JsonSchema): JsonSchema[] =>
  (s.oneOf ?? s.anyOf ?? []).map((a) => deref(doc, a)).filter((a) => a.type !== 'null');

/** True when a schema says something about its value. */
export const isDescribed = (s: JsonSchema | undefined): s is JsonSchema =>
  !!s && ['$ref', 'type', 'properties', 'oneOf', 'anyOf', 'allOf', 'enum'].some((k) => k in s);

export const typeText = (doc: Doc, schema: JsonSchema = {}): string => {
  const s = deref(doc, schema);
  if (s.enum) {
    const more = s.enum.length > MAX_ENUM ? ' | ...' : '';
    return `${s.enum.slice(0, MAX_ENUM).join(' | ')}${more}`;
  }
  const alts = alternatives(doc, s);
  if (alts.length) return [...new Set(alts.map((a) => typeText(doc, a)))].join(' | ');
  const [type] = typesOf(s);
  if (type === 'array') return `${typeText(doc, s.items)}[]`;
  return type ?? 'any';
};

const scalar = (s: JsonSchema, type: string | undefined): unknown => {
  if (type === 'string')
    return s.format === 'date-time' ? '2027-01-01T00:00:00.000Z' : `<${s.format ?? 'string'}>`;
  if (type === 'integer' || type === 'number') return s.minimum ?? 1;
  return type === 'boolean' ? true : {};
};

/** One example value that fits a schema. */
export const sampleOf = (doc: Doc, schema: JsonSchema = {}, depth = 0): unknown => {
  const s = deref(doc, schema);
  const next = (v: JsonSchema | undefined) => sampleOf(doc, v, depth + 1);
  if (depth > MAX_DEPTH) return {};
  if (s.const !== undefined) return s.const;
  if (s.default !== undefined) return s.default;
  if (s.enum) return s.enum[0];
  if (s.allOf) return Object.assign({}, ...s.allOf.map(next));
  const [alt] = alternatives(doc, s);
  if (alt) return next(alt);
  const [type] = typesOf(s);
  if (type === 'array') return [next(s.items)];
  if (type !== 'object') return scalar(s, type);
  return Object.fromEntries(Object.entries(s.properties ?? {}).map(([k, v]) => [k, next(v)]));
};
