import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { ContractOperation, OpenApi } from './contract.types.js';
import { openApiOf } from './contracts.js';
import { EXTENSIONS } from './extensions.js';
import { routesOf } from './routes.js';
import { deref, sampleOf, typeText } from './schema.js';
import { isReferenceSlug } from './slug.js';
import { baseUrlOf, contractUrlOf, SOURCES, sourceOfSlug } from './sources.js';

const ADMIN_IDS = [
  'cloud',
  'logs',
  'users',
  'logs-admin',
  'marketplace-admin',
  'infrastructure',
  'agentage-code-factory',
];

const docWith = (op: Partial<ContractOperation>, path = '/api/x/a', method = 'get'): OpenApi => ({
  info: { version: '1' },
  paths: {
    [path]: {
      [method]: { summary: 'S', security: [], responses: { '200': {} }, ...op },
    },
  },
});

describe('the extensions of the reference', () => {
  it('has one entry for each contract folder and for Memory', () => {
    const folder = new URL('../contracts/', import.meta.url);
    const dirs = readdirSync(folder, { withFileTypes: true }).filter((e) => e.isDirectory());
    const ids = SOURCES.map((s) => s.id);
    expect(ids.toSorted()).toEqual([...dirs.map((d) => d.name), 'memory'].toSorted());
  });

  it.each(EXTENSIONS)('$id: every route of the contract is classified', ({ id, routes }) => {
    const doc = openApiOf(id);
    const inContract = Object.values(doc.paths).flatMap((ops) => Object.keys(ops));
    expect(routes).toHaveLength(inContract.length);
    for (const { path, params } of routes) {
      const names = params.filter((p) => p.in === 'path').map((p) => `{${p.name}}`);
      expect(names.toSorted(), path).toEqual((path.match(/\{\w+\}/g) ?? []).toSorted());
    }
  });

  it('marks the admin extensions and every route and tool in them', () => {
    const admin = EXTENSIONS.filter((e) => e.admin);
    expect(admin.map((e) => e.id)).toEqual(ADMIN_IDS);
    for (const e of admin) expect([...e.routes, ...e.tools].every((r) => r.admin)).toBe(true);
  });

  it('the page-only routes are those of mcps that say so and the token routes of Memory', () => {
    const pageOnly = (id: string) =>
      EXTENSIONS.find((e) => e.id === id)?.routes.filter((r) => r.pageOnly) ?? [];
    expect(pageOnly('mcps').every((r) => r.summary.includes('PAGE_ONLY'))).toBe(true);
    expect(pageOnly('mcps').length).toBeGreaterThan(0);
    expect(pageOnly('memory').map((r) => `${r.method} ${r.path}`)).toEqual([
      'GET /api/memory/tokens',
      'POST /api/memory/tokens',
      'GET /api/memory/tokens/calls',
      'DELETE /api/memory/tokens/{id}',
    ]);
  });

  it('reads the tools with their scope, and with their inputs when the host shows them', () => {
    const tools = EXTENSIONS.flatMap((e) => e.tools);
    const search = tools.find((t) => t.name === 'memory_search');
    expect(search?.scope).toBe('read');
    expect(search?.inputs?.find((i) => i.name === 'query')?.required).toBe(true);
    expect(tools.find((t) => t.name === 'market_search')?.scope).toBe('public');
    expect(tools.find((t) => t.name === 'cloud_state')?.inputs).toBeUndefined();
  });
});

describe('a route that the model cannot classify is refused', () => {
  it.each([
    ['no security', docWith({ security: undefined }), 'names no security'],
    ['a foreign scope', docWith({ security: [{ pat: ['y:read'] }] }), 'unknown scope y:read'],
    ['an unknown verb', docWith({ security: [{ pat: ['x:own'] }] }), 'unknown scope x:own'],
    ['two scopes', docWith({ security: [{ pat: ['x:read', 'x:write'] }] }), 'one scope'],
    ['no summary', docWith({ summary: '' }), 'no summary'],
    ['no good answer', docWith({ responses: { '400': {} } }), 'no good answer'],
    ['a foreign path', docWith({}, '/api/y/a'), 'not a path of x'],
    ['an unknown method', docWith({}, '/api/x/a', 'trace'), 'unknown method'],
    ['a nameless parameter', docWith({ parameters: [{ in: 'query' }] }), 'no name or place'],
  ])('%s', (_, doc, message) => {
    expect(() => routesOf('x', doc)).toThrow(message);
  });

  it('reads public, optional, scoped and own routes', () => {
    const one = (op: Partial<ContractOperation>) => routesOf('x', docWith(op))[0];
    expect(one({})?.scope).toBe('public');
    expect(one({ security: [{}, { pat: ['x:read'] }] })?.scope).toBe('optional');
    const own = one({ security: [{ pat: ['x:admin'] }], 'x-agentage-admin': 'own' });
    expect(own).toMatchObject({ scope: 'admin', admin: true, own: true });
  });
});

describe('the schema helpers', () => {
  const doc = { components: { schemas: { Id: { type: 'string' } } } };
  const id = { $ref: '#/components/schemas/Id' };

  it('follow references and refuse an unknown one', () => {
    expect(typeText(doc, { type: 'array', items: id })).toBe('string[]');
    expect(() => deref(doc, { $ref: '#/components/schemas/No' })).toThrow('has no');
  });

  it('write a type as text', () => {
    expect(typeText(doc, { enum: ['a', 'b'] })).toBe('a | b');
    expect(typeText(doc, { enum: [1, 2, 3, 4, 5, 6, 7] })).toBe('1 | 2 | 3 | 4 | 5 | 6 | ...');
    expect(typeText(doc, { anyOf: [id, { type: 'number' }, { type: 'null' }] })).toBe(
      'string | number'
    );
    expect(typeText(doc)).toBe('any');
  });

  it('make an example of each kind', () => {
    const properties = {
      a: id,
      b: { type: 'integer', minimum: 3 },
      c: { type: ['boolean', 'null'] },
      d: { const: 'x' },
      e: { default: 5 },
      f: { enum: ['one', 'two'] },
      g: { allOf: [{ properties: { h: { type: 'string', format: 'date-time' } } }] },
      i: { oneOf: [{ type: 'null' }, { type: 'array', items: id }] },
    };
    expect(sampleOf(doc, { properties })).toEqual({
      a: '<string>',
      b: 3,
      c: true,
      d: 'x',
      e: 5,
      f: 'one',
      g: { h: '2027-01-01T00:00:00.000Z' },
      i: ['<string>'],
    });
  });
});

describe('the page addresses', () => {
  it('find the source of a slug', () => {
    expect(sourceOfSlug('reference/mcps')?.label).toBe('MCPs');
    expect(sourceOfSlug('mcps')).toBeUndefined();
    expect(['reference', 'reference/x', 'references'].map(isReferenceSlug)).toEqual([
      true,
      true,
      false,
    ]);
  });

  it('name the host of the extension', () => {
    const platform = SOURCES.find((s) => s.id === 'platform')!;
    expect(baseUrlOf(platform)).toBe('https://core.agentage.io/api/platform');
    expect(contractUrlOf(platform)).toBe('https://core.agentage.io/api/platform/openapi.json');
  });
});
