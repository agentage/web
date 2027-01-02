import { startTestServer, type TestServer } from '@agentage/extension';
import { afterEach, describe, expect, it } from 'vitest';
import { mirrorOf } from '../lib/docs/doc-urls.js';
import { PAGES } from '../lib/docs/registry.js';
import { create } from './index.js';

let close: (() => Promise<void>) | undefined;
afterEach(async () => {
  await close?.();
  close = undefined;
});

const start = async (): Promise<TestServer> => {
  const server = await startTestServer({ create, caller: null });
  close = server.close;
  return server;
};

const get = async (path: string) => {
  const server = await start();
  const res = await server.fetch(`/api/docs${path}`);
  return { res, body: await res.text() };
};

// The root files of the old docs host; every one but the favicon has a twin under /api/docs.
const FILES = ['/llms.txt', '/llms-full.txt', '/docs.md', '/robots.txt', '/sitemap.xml'];

describe('the docs api', () => {
  it('serves llms.txt as plain text with no token', async () => {
    const { res, body } = await get('/llms.txt');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/plain');
    expect(body).toContain('https://docs.agentage.io/rest-api.md');
  });

  it('serves the full docs and the compact summary', async () => {
    expect((await get('/llms-full.txt')).body).toContain('# REST API');
    expect((await get('/docs.md')).body).toMatch(/^# Agentage Memory - Docs/);
  });

  it('serves one page as markdown for each slug, the overview as `overview`', async () => {
    const { res, body } = await get('/md/mcp-server');
    expect(res.headers.get('content-type')).toContain('text/markdown');
    expect(body).toMatch(/^# MCP server/);
    expect((await get('/md/overview')).body).toMatch(/^# Agentage Memory\n/);
    expect(PAGES).toHaveLength(17);
  });

  it('an unknown page is 404', async () => {
    expect((await get('/md/nope')).res.status).toBe(404);
  });

  it('serves robots.txt as plain text, byte for byte', async () => {
    const { res, body } = await get('/robots.txt');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/plain');
    expect(body).toContain('Sitemap: https://agentage.io/sitemap.xml');
  });

  it('serves the sitemap of the docs pages as xml, 17 addresses in the old host form', async () => {
    const { res, body } = await get('/sitemap.xml');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('application/xml');
    expect(body.match(/<loc>/g)).toHaveLength(17);
    expect(body).toContain('<loc>https://docs.agentage.io</loc>');
    expect(body).toContain('<loc>https://docs.agentage.io/mcp-server</loc>');
    expect(body).not.toContain('agentage.io/blog');
  });
});

describe('the root routes of the old docs host', () => {
  it('each file answers 200 with the content type and the exact body of its api twin', async () => {
    const server = await start();
    for (const path of FILES) {
      const twin = await server.fetch(`/api/docs${path}`);
      const root = await server.fetch(path);
      expect(root.status, path).toBe(200);
      expect(root.headers.get('content-type'), path).toBe(twin.headers.get('content-type'));
      expect(await root.text(), path).toBe(await twin.text());
    }
  });

  it('every page mirror answers at /<slug>.md and /docs/<slug>.md like its twin', async () => {
    const server = await start();
    for (const slug of PAGES.map((p) => mirrorOf(p.slug))) {
      const twin = await server.fetch(`/api/docs/md/${slug}`);
      const body = await twin.text();
      for (const path of [`/${slug}.md`, `/docs/${slug}.md`]) {
        const root = await server.fetch(path);
        expect(root.status, path).toBe(200);
        expect(root.headers.get('content-type'), path).toBe(twin.headers.get('content-type'));
        expect(await root.text(), path).toBe(body);
      }
    }
  });

  it('serves the favicon of the old site as an icon', async () => {
    const server = await start();
    const root = await server.fetch('/favicon.ico');
    expect(root.status).toBe(200);
    expect(root.headers.get('content-type')).toBe('image/x-icon');
    expect((await root.arrayBuffer()).byteLength).toBe(4993);
  });

  it('an undeclared root path is 404', async () => {
    const server = await start();
    expect((await server.fetch('/nope.txt')).status).toBe(404);
    expect((await server.fetch('/index.md')).status).toBe(404);
    expect((await server.fetch('/docs/index.md')).status).toBe(404);
  });

  it('answers HEAD like GET with no body, with the content type of its twin', async () => {
    const server = await start();
    const twins: [string, string][] = [
      ['/llms.txt', '/api/docs/llms.txt'],
      ['/connect.md', '/api/docs/md/connect'],
    ];
    for (const [path, twinPath] of twins) {
      const twin = await server.fetch(twinPath);
      const head = await server.fetch(path, { method: 'HEAD' });
      expect(head.status, path).toBe(200);
      const twinType = twin.headers.get('content-type');
      expect(twinType, path).not.toBeNull();
      expect(head.headers.get('content-type'), path).toBe(twinType);
      expect(await head.text(), path).toBe('');
    }
  });
});
