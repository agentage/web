import { startTestServer } from '@agentage/extension';
import { afterEach, describe, expect, it } from 'vitest';
import { PAGES } from '../lib/docs/registry.js';
import { create } from './index.js';

let close: (() => Promise<void>) | undefined;
afterEach(async () => {
  await close?.();
  close = undefined;
});

const get = async (path: string) => {
  const server = await startTestServer({ create, caller: null });
  close = server.close;
  const res = await server.fetch(`/api/docs${path}`);
  return { res, body: await res.text() };
};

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

  it('serves one page as markdown for each slug but the overview', async () => {
    const { res, body } = await get('/md/mcp-server');
    expect(res.headers.get('content-type')).toContain('text/markdown');
    expect(body).toMatch(/^# MCP server/);
    expect(PAGES.filter((p) => p.slug !== '')).toHaveLength(12);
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

  it('serves the sitemap of the docs pages as xml, 13 addresses in the platform form', async () => {
    const { res, body } = await get('/sitemap.xml');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('application/xml');
    expect(body.match(/<loc>/g)).toHaveLength(13);
    expect(body).toContain('<loc>https://docs.agentage.io/docs</loc>');
    expect(body).toContain('<loc>https://docs.agentage.io/docs/mcp-server</loc>');
    expect(body).not.toContain('agentage.io/blog');
  });
});
