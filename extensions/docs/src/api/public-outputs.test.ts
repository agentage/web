import { startTestServer, type TestServer } from '@agentage/extension';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DocPage } from '../lib/docs/types.js';
import { EXTENSIONS } from '../lib/docs/reference/extensions.js';

const FILES = ['/llms.txt', '/llms-full.txt', '/docs.md', '/sitemap.xml'];

let close: (() => Promise<void>) | undefined;
afterEach(async () => {
  await close?.();
  close = undefined;
  vi.doUnmock('../lib/docs/content/connectors.js');
  vi.resetModules();
});

const start = async (): Promise<TestServer> => {
  const { create } = await import('./index.js');
  const server = await startTestServer({ create, caller: null });
  close = server.close;
  return server;
};

const statusOf = async (server: TestServer, slug: string) => {
  const paths = [`/api/docs/md/${encodeURIComponent(slug)}`, `/${slug}.md`, `/docs/${slug}.md`];
  const answers = await Promise.all(paths.map((p) => server.fetch(p)));
  return answers.map((r) => r.status);
};

const textOf = async (server: TestServer) => {
  const files = await Promise.all(FILES.map((f) => server.fetch(`/api/docs${f}`)));
  const { PAGES } = await import('../lib/docs/registry.js');
  const slugs = PAGES.map((p) => p.slug || 'overview');
  const mirrors = await Promise.all(slugs.map((s) => server.fetch(`/api/docs/md/${s}`)));
  return (await Promise.all([...files, ...mirrors].map((r) => r.text()))).join('\n');
};

describe('the public outputs', () => {
  it('have no page, route or address of the API reference', async () => {
    const server = await start();
    const text = await textOf(server);
    expect(text).toContain('# REST API');
    expect(text).not.toMatch(/(docs\.agentage\.io|\/docs)\/reference/);
    for (const { label, routes } of EXTENSIONS) {
      expect(text).not.toContain(`# ${label} API`);
      for (const r of routes) expect(text).not.toContain(`${r.method} ${r.path}\``);
    }
    for (const slug of ['reference', 'reference/memory', 'reference/cloud'])
      expect(await statusOf(server, slug), slug).toEqual([404, 404, 404]);
  });

  it('lose a guide that is marked for an admin', async () => {
    vi.resetModules();
    vi.doMock('../lib/docs/content/connectors.js', async (original) => {
      const { connectorsDoc } = await original<{ connectorsDoc: DocPage }>();
      return { connectorsDoc: { ...connectorsDoc, audience: 'admin' } };
    });
    const server = await start();
    expect(await statusOf(server, 'connectors')).toEqual([404, 404, 404]);
    expect(await statusOf(server, 'mcps')).toEqual([200, 200, 200]);
    const { connectorsDoc } = await import('../lib/docs/content/connectors.js');
    const text = await textOf(server);
    expect(text).not.toContain(connectorsDoc.lede);
    // Links in the texts of other pages stay (CLAUDE.md, Hide a guide); the entries of the page go.
    for (const entry of ['/connectors</loc>', 'Source: https://docs.agentage.io/connectors.md'])
      expect(text, entry).not.toContain(entry);
    const { ADMIN_NAV, DOC_NAV } = await import('../lib/docs/nav.js');
    const slugsOf = (groups: typeof DOC_NAV) => groups.flatMap((g) => g.items.map((i) => i.slug));
    expect(slugsOf(DOC_NAV)).not.toContain('connectors');
    expect(slugsOf(ADMIN_NAV)).toEqual(['connectors']);
  });
});
