import { describe, expect, it } from 'vitest';
import { API_ENDPOINTS, REST_ROUTES, type Operation } from './api-endpoints.js';
import { REST_API_BASE_URL } from './constants.js';
import contract from './contracts/memory.mcpc.json' with { type: 'json' };
import openapi from './contracts/openapi.json' with { type: 'json' };
import { ENDPOINT_TEXTS } from './endpoint-texts.js';
import { GUIDES } from './registry.js';
import { llmsTxt } from './llms-txt.js';
import { docsMarkdown, fullMarkdown } from './markdown.js';
import { mcpToolsDoc } from './content/mcp-tools.js';
import { restApiDoc } from './content/rest-api.js';
import { pageMarkdown } from './page-markdown.js';
import { hintsOf, MCP_TOOL_GROUPS } from './tool-contracts.js';

interface Schema {
  properties: Record<string, unknown>;
  required?: string[];
}
type Tool = {
  name: string;
  scope: string;
  annotations: { readOnlyHint: boolean; destructiveHint: boolean };
  inputSchema: Schema;
  outputSchema: Schema;
};
const TOOLS = contract.tools as unknown as Tool[];
const NAMES = TOOLS.map((t) => t.name);

// Every text that a person writes, except the drawings (app-part.test.tsx reads those).
const TEXT = [
  fullMarkdown(GUIDES),
  pageMarkdown(restApiDoc),
  docsMarkdown(),
  llmsTxt(GUIDES),
  ...GUIDES.flatMap((p) => p.keywords ?? []),
].join('\n');

// `memory_*` names the family; any other memory_ word must be a tool of the contract.
const strayTools = (text: string): string[] =>
  (text.match(/\bmemory_(?!\*)\w*/g) ?? []).filter((name) => !NAMES.includes(name));

const fits = (example: string, { properties, required = [] }: Schema) => {
  const keys = Object.keys(JSON.parse(example) as object);
  expect(Object.keys(properties)).toEqual(expect.arrayContaining(keys));
  expect(keys).toEqual(expect.arrayContaining(required));
};

describe('the docs text against the MCP contract', () => {
  const rows = MCP_TOOL_GROUPS.flatMap((g) => g.items);

  it('shows every tool of the contract once', () => {
    expect(rows.map((r) => r.name).sort()).toEqual([...NAMES].sort());
  });

  it.each(TOOLS)('$name: arguments, required flags and examples fit', (tool) => {
    const row = rows.find((r) => r.name === tool.name)!;
    const { properties, required = [] } = tool.inputSchema;
    expect(row.args.map((a) => a.name).sort()).toEqual(Object.keys(properties).sort());
    const flagged = row.args.filter((a) => a.required === 'required').map((a) => a.name);
    expect(flagged.sort()).toEqual([...required].sort());
    fits(row.input, tool.inputSchema);
    fits(row.result, tool.outputSchema);
  });

  it.each(TOOLS)('$name: the scope and the hints are on the page and in the mirror', (tool) => {
    const row = rows.find((r) => r.name === tool.name)!;
    const { readOnlyHint, destructiveHint } = tool.annotations;
    expect([row.scope, row.readOnly, row.destructive]).toEqual([
      tool.scope,
      readOnlyHint,
      destructiveHint,
    ]);
    const part = pageMarkdown(mcpToolsDoc).split(`#### \`${tool.name}\``)[1]?.split('\n#### ')[0];
    for (const text of [hintsOf(row), `When to use: ${row.when}`, `Errors: ${row.errors}`])
      expect(part).toContain(text);
  });

  it('names no tool that is not in the contract', () => {
    expect(strayTools(TEXT)).toEqual([]);
  });

  it('the check in llms.txt sends arguments that fit the contract', () => {
    const calls = [...llmsTxt(GUIDES).matchAll(/`(memory_\w+)` with `(\{.*?\})`/g)];
    expect(calls.map(([, name]) => name)).toEqual(['memory_write', 'memory_read']);
    for (const [, name, args = ''] of calls)
      fits(args, TOOLS.find((t) => t.name === name)!.inputSchema);
  });

  it('the scan finds a wrong name', () => {
    expect(strayTools('`memory_*`, memory_read, memory__read, memory__*, memory_move')).toEqual([
      'memory__read',
      'memory__',
      'memory_move',
    ]);
  });
});

const PATHS = openapi.paths as unknown as Record<string, Record<string, Operation>>;
const ROUTES = Object.entries(PATHS).flatMap(([path, methods]) =>
  Object.entries(methods).map(([method, op]) => ({
    route: `${method.toUpperCase()} ${path.replace('/api/memory', '')}`,
    op,
  }))
);
const SCOPES = new Set(ROUTES.flatMap(({ op }) => op.security.flatMap((s) => s.pat)));

// `GET /x` in the text, and `curl -X POST ... "<base>/x?q"` with its samples filled in.
const callsIn = (text: string): string[] =>
  [...text.matchAll(/curl -s(?: -X (\w+))?[^`]*?"([^"]*)"\n/g)].map(
    ([, method = 'GET', url = '']) =>
      url.startsWith(`${REST_API_BASE_URL}/`)
        ? `${method} ${url.slice(REST_API_BASE_URL.length).split('?')[0]}`
        : url
  );

const strayRoutes = (text: string): string[] => {
  const known = ROUTES.map(({ route }) => route);
  const shown = [...text.matchAll(/\b(?:GET|POST|PUT|PATCH|DELETE) \/[^\s`"]*/g)].map(([r]) => r);
  const called = callsIn(text);
  const fitsOne = (call: string) =>
    known.some((r) => new RegExp(`^${r.replace(/\{\w+\}/g, '[^/]+')}$`).test(call));
  return [...shown.filter((r) => !known.includes(r)), ...called.filter((c) => !fitsOne(c))];
};

describe('the docs text against the REST contract', () => {
  const rows = API_ENDPOINTS.flatMap((g) => g.items);

  it('shows every route of the contract once, and no text is left over', () => {
    const routes = ROUTES.map(({ route }) => route).sort();
    expect(rows.map((r) => `${r.method} ${r.path}`).sort()).toEqual(routes);
    expect(Object.keys(ENDPOINT_TEXTS).sort()).toEqual(routes);
  });

  it.each(ROUTES)('$route: scope, parameters, statuses and example fit', ({ route, op }) => {
    const row = rows.find((r) => `${r.method} ${r.path}` === route)!;
    expect(row.scope).toBe(op.security[0]?.pat[0]);
    const body = op.requestBody?.content['application/json']?.schema;
    const names = [
      ...(op.parameters ?? []).map((p) => p.name),
      ...Object.keys(body?.properties ?? {}),
    ];
    expect(row.params.map((p) => p.name)).toEqual(names);
    expect(names).toEqual(expect.arrayContaining(Object.keys(ENDPOINT_TEXTS[route]?.params ?? {})));
    const statuses = [row.success.status, ...row.errors.map((e) => e.status)];
    const documented = Object.keys(op.responses).filter((s) => s !== '304');
    expect(statuses).toEqual(expect.arrayContaining(documented));
    expect(row.errors.every((e) => e.meaning)).toBe(true);
    const answer = op.responses[row.success.status]?.content?.['application/json']?.schema;
    const data = answer?.properties?.['data'] ?? answer;
    if (row.success.body && data?.properties)
      fits(JSON.stringify(ENDPOINT_TEXTS[route]?.result), data as Schema);
    const sent = ENDPOINT_TEXTS[route]?.sample?.body;
    if (sent) fits(JSON.stringify(sent), body as Schema);
  });

  it('names no route, scope or address that is not in the contract', () => {
    // The first call of the REST page is in its mirror and in the full file.
    expect(callsIn(TEXT)).toHaveLength(rows.filter((r) => r.curl).length + 2);
    expect(strayRoutes(TEXT)).toEqual([]);
    expect(TEXT.match(/\bmemory:\w+/g)?.filter((s) => !SCOPES.has(s))).toEqual([]);
    expect(TEXT).not.toMatch(/api\.agentage\.io|\/v1\b|If-Match|UNAUTHENTICATED/);
  });

  it('the route list says which routes refuse the token of a script', () => {
    const appOnly = REST_ROUTES.filter(([, text]) => text.includes('only the signed-in')).map(
      ([route]) => route
    );
    expect(appOnly).toEqual(ROUTES.map((r) => r.route).filter((r) => r.includes(' /tokens')));
  });

  it('the scan finds a wrong route, method and host', () => {
    const wrong = [
      '`GET /memories/{memory}/export`',
      `curl -s -X PUT "${REST_API_BASE_URL}/memories/work"\n`,
      'curl -s "https://api.example.test/memories"\n',
      `curl -s "${REST_API_BASE_URL}/memories/work/notes?folder=a"\n`,
    ].join('\n');
    expect(strayRoutes(wrong)).toEqual([
      'GET /memories/{memory}/export',
      'PUT /memories/work',
      'https://api.example.test/memories',
    ]);
  });
});
