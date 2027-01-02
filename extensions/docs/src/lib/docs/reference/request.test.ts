import { describe, expect, it } from 'vitest';
import { EXTENSIONS } from './extensions.js';
import type { RefRoute } from './reference.types.js';
import {
  canTry,
  curlOf,
  inputsOf,
  missingFields,
  requestPath,
  startValues,
  withField,
} from './request.js';

const find = (id: string, name: string) => {
  const extension = EXTENSIONS.find((e) => e.id === id)!;
  const route = extension.routes.find((r) => `${r.method} ${r.path}` === name)!;
  return { extension, route, start: startValues(route) };
};
const fill = (route: RefRoute, texts: Record<string, string>) =>
  inputsOf(route).reduce(
    (values, f) => (texts[f.name] ? withField(values, f, texts[f.name]!) : values),
    startValues(route)
  );

describe('the request of the page', () => {
  const links = find('memory', 'GET /api/memory/memories/{memory}/links');

  it('fills the path and the query, encoded', () => {
    expect(requestPath(links.route, links.start)).toBe('/api/memory/memories/{memory}/links');
    expect(missingFields(links.route, links.start)).toEqual(['memory', 'path']);
    const values = fill(links.route, { memory: '$& work', path: 'a/b.md' });
    expect(missingFields(links.route, values)).toEqual([]);
    expect(requestPath(links.route, values)).toBe(
      '/api/memory/memories/%24%26%20work/links?path=a%2Fb.md'
    );
  });

  it('writes the cURL call with the name of a token variable', () => {
    expect(curlOf(links.extension, links.route, fill(links.route, { memory: 'work' }))).toBe(
      'curl "https://platform.agentage.io/api/memory/memories/work/links" \\\n' +
        '  -H "Authorization: Bearer $AGENTAGE_TOKEN"'
    );
  });

  it('writes the body, quoted for a shell, and no token on a public route', () => {
    const { extension, route, start } = find('memory', 'POST /api/memory/memories');
    const call = curlOf(extension, route, { ...start, body: `{"name":"it's"}` });
    expect(call).toContain('curl -X POST');
    expect(call).toContain(`-d '{"name":"it'\\''s"}'`);
    const open = find('marketplace', 'GET /api/marketplace/places');
    expect(curlOf(open.extension, open.route, open.start)).not.toContain('Authorization');
  });

  it('saves an answer that is a file, and sends a raw body from a file', () => {
    const zip = find('memory', 'GET /api/memory/memories/export');
    expect(curlOf(zip.extension, zip.route, zip.start)).toContain('-o answer');
    const raw = find('mcps', 'POST /api/mcps/custom/{name}/mcp');
    expect(curlOf(raw.extension, raw.route, raw.start)).toContain('--data-binary @body');
    expect(canTry(raw.route)).toBe(false);
  });

  it('a page-only route cannot be tried', () => {
    expect(canTry(find('mcps', 'GET /api/mcps/tokens').route)).toBe(false);
    expect(canTry(links.route)).toBe(true);
  });

  it('a header has no field', () => {
    const { route } = find('memory', 'GET /api/memory/sync');
    expect(route.params.map((p) => p.in)).toEqual(['header']);
    expect(inputsOf(route)).toEqual([]);
  });
});
