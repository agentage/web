import { readdirSync, readFileSync } from 'node:fs';
import { createTestContext } from '@agentage/extension';
import { describe, expect, it } from 'vitest';
import { create } from './index.js';

// The docs pages, as the docs extension names them in its navigation.
const docsNav = JSON.parse(readFileSync('../docs/package.json', 'utf8')) as {
  agentage: { app: { nav: { items: { path: string }[] }[] } };
};
const SLUGS = docsNav.agentage.app.nav.flatMap((group) => group.items.map((item) => item.path));

const contract = JSON.parse(
  readFileSync('../docs/src/lib/docs/contracts/memory.mcpc.json', 'utf8')
) as { tools: { name: string }[] };
const TOOL_NAMES = contract.tools.map((tool) => tool.name).sort();

const openapi = JSON.parse(readFileSync('../docs/src/lib/docs/contracts/openapi.json', 'utf8')) as {
  paths: Record<string, object>;
};
const ROUTES = Object.entries(openapi.paths)
  .flatMap(([path, methods]) =>
    Object.keys(methods).map((m) => `${m.toUpperCase()} ${path.replace('/api/memory', '')}`)
  )
  .sort();

const siteOn = (origin: string) =>
  create({ ...createTestContext(), extension: { ...createTestContext().extension, origin } });
const ORIGIN = 'https://next.example.test';
const site = siteOn(ORIGIN);
const prod = siteOn('https://agentage.io');
const text = (path: string, from = site) => {
  const entry = from[path];
  expect(typeof entry).toBe('string');
  return entry as string;
};
const files = readdirSync('dist/pages/site', { recursive: true, withFileTypes: true });
const exported = (file: string) =>
  readFileSync(`dist/pages/site/${file}`, 'utf8').replace(
    /site-fqdn\.sentinel\.invalid/gi,
    'agentage.io'
  );
const pages = (from: typeof site) =>
  Object.values(from).filter(
    (e): e is string => typeof e === 'string' && e.startsWith('<!DOCTYPE')
  );

describe('the pages site', () => {
  it('maps every exported file to one path', () => {
    expect(Object.keys(site)).toHaveLength(files.filter((e) => e.isFile()).length + 3);
    expect(Object.keys(site)).toEqual(expect.arrayContaining(['/', '/blog', '/unsubscribe']));
  });

  it('has its own 404 page at /404 for the kit, and no twin that answers 200', () => {
    expect(text('/404', prod)).toContain('Page not found');
    expect(Object.keys(prod).filter((path) => path.startsWith('/_not-found'))).toEqual([]);
  });

  it('serves the sitemap and the canonical on the origin', () => {
    expect(text('/sitemap.xml')).toContain(`<loc>${ORIGIN}/blog</loc>`);
    expect(text('/')).toContain(`<link rel="canonical" href="${ORIGIN}"`);
  });

  it.each(['/blog', '/contacts', '/privacy', '/terms', '/unsubscribe'])(
    'names %s as its own canonical',
    (path) => {
      expect(text(path)).toContain(`<link rel="canonical" href="${ORIGIN}${path}"`);
    }
  );

  it('closes a host other than agentage.io to crawlers: robots Disallow, every page noindex', () => {
    expect(text('/robots.txt')).toBe('User-agent: *\nDisallow: /\n');
    expect(pages(site).length).toBeGreaterThan(10);
    expect(
      pages(site).every((html) => html.includes('<meta name="robots" content="noindex"/>'))
    ).toBe(true);
  });

  it('keeps robots, the sitemap and the pages of agentage.io byte for byte', () => {
    expect(text('/robots.txt', prod)).toBe(exported('robots.txt'));
    expect(text('/sitemap.xml', prod)).toBe(exported('sitemap.xml'));
    expect(text('/', prod)).toBe(exported('index.html'));
    expect(
      pages(prod).some((html) => html.includes('<head><meta name="robots" content="noindex"/>'))
    ).toBe(false);
  });

  it('lists every docs page in llms.txt, llms-full.txt and the sitemap', () => {
    const docs = 'https://docs.agentage.io';
    const index = text('/llms.txt', prod);
    const full = text('/llms-full.txt', prod);
    const map = text('/sitemap.xml', prod);
    expect(SLUGS.length).toBeGreaterThan(10);
    for (const slug of SLUGS) {
      expect(index).toContain(slug ? `${docs}/${slug}.md` : `${docs}/docs.md`);
      expect(map).toContain(`<loc>${slug ? `${docs}/${slug}` : docs}</loc>`);
    }
    const endpoint = 'https://platform.agentage.io/mcp';
    expect(index).toContain(`MCP endpoint: ${endpoint} (Streamable HTTP)`);
    // The docs part comes first; the blog posts after it may name the alias.
    const docsPart = full.slice(0, full.indexOf('HTML version:'));
    expect(docsPart).toContain(`MCP endpoint: \`${endpoint}\``);
    expect(docsPart.split('https://memory.agentage.io/mcp')).toHaveLength(2);
    for (const client of ['Claude Code', 'VS Code', 'Cursor']) expect(docsPart).toContain(client);
  });

  it('names the tools of the memory contract in llms.txt and llms-full.txt, and no other', () => {
    for (const path of ['/llms.txt', '/llms-full.txt']) {
      const named = text(path, prod).match(/\bmemory_(?!\*)\w*/g) ?? [];
      expect([...new Set(named)].sort(), path).toEqual(TOOL_NAMES);
    }
  });

  it('names the REST base URL and every route of the memory contract in llms-full.txt', () => {
    const full = text('/llms-full.txt', prod);
    const docsPart = full.slice(0, full.indexOf('HTML version:'));
    expect(docsPart).toContain('`https://platform.agentage.io/api/memory`');
    const named = [...docsPart.matchAll(/`((?:GET|POST|PUT|PATCH|DELETE) \/[^`]*)`/g)];
    expect(named.map(([, route]) => route).sort()).toEqual(ROUTES);
    for (const auth of [text('/llms.txt', prod), docsPart])
      expect(auth).toContain('](https://platform.agentage.io/mcps) as a bearer header');
    for (const path of ['/llms.txt', '/llms-full.txt', '/sitemap.xml'])
      expect(text(path, prod), path).not.toMatch(/api\.agentage\.io|dashboard\.agentage\.io/);
  });

  it('drops the docs: /docs and below redirect to the docs host', () => {
    const to = { redirect: 'https://docs.next.example.test/' };
    expect(Object.entries(site).filter(([path]) => /^\/docs/.test(path))).toEqual([
      ['/docs', to],
      ['/docs/*', to],
    ]);
    expect(prod['/docs/*']).toEqual({ redirect: 'https://docs.agentage.io/' });
  });

  it('sends /cli to the cli readme, not back to the docs host', () => {
    const to = { redirect: 'https://github.com/agentage/cli' };
    expect(prod['/cli']).toEqual(to);
  });

  it('keeps no host token in any text entry', () => {
    const texts = Object.values(site).filter((entry) => typeof entry === 'string');
    expect(texts.filter((entry) => /site-fqdn\.sentinel\.invalid/i.test(entry))).toEqual([]);
  });

  it('links the apex to the deployment origin in the page, its .md and llms-full.txt', () => {
    const link = `[Agentage Memory](${ORIGIN})`;
    expect(text('/llms-full.txt')).toContain(link);
    expect(text('/blog/agentage-galaxy-3d-graph.md')).toContain(link);
    expect(text('/blog/agentage-galaxy-3d-graph')).toContain(`href="${ORIGIN}">Agentage Memory`);
    expect(text('/llms-full.txt', prod)).toContain('[Agentage Memory](https://agentage.io)');
  });

  it('types the images without an extension and keeps their bytes', () => {
    const og = site['/opengraph-image'] as { type: string; body: Uint8Array };
    expect(og.type).toBe('image/png');
    expect([...og.body.subarray(1, 4)]).toEqual([...Buffer.from('PNG')]);
    expect(site['/twitter-image']).toMatchObject({ type: 'image/png' });
  });

  it('serves the .md mirrors and leaves mcp-registry-auth to the api', () => {
    const md = Object.keys(site).filter((path) => /^\/blog\/[^/]+\.md$/.test(path));
    expect(md).toHaveLength(6);
    expect(site['/mcp-registry-auth']).toBeUndefined();
    expect(Object.keys(site).some((path) => /^\/(blog|docs)-md\//.test(path))).toBe(false);
  });

  it('posts the forms to the relative subscribers path, never the api host', () => {
    const chunks = Object.entries(site).filter(([path]) => path.endsWith('.js'));
    const js = chunks.map(([, body]) => String(body)).join('\n');
    expect(js).toContain('/api/root/subscribers');
    expect(js).toContain('/api/root/subscribers/unsubscribe?email=');
    expect(js).not.toMatch(/\/waitlist/);
  });
});

// The site's own file: a variable specifier keeps its DOM types out of this tsconfig.
const SESSION = '../../site/src/lib/session.ts';
type Session = { user: object | null; signInUrl: string; signOut?: string };
const { signedOutSession, sessionFrom, signInHref, sameOriginPath, displayName } = (await import(
  SESSION
)) as {
  sessionFrom: (body: unknown) => Session | null;
  signInHref: (base: string, returnTo?: string) => string;
  sameOriginPath: (value: unknown) => string | undefined;
  displayName: (user: { id: string; email?: string; name?: string }) => string;
  signedOutSession: (get: typeof fetch) => Promise<Session>;
};
const answering = (status: number, body: unknown) => async () =>
  new Response(JSON.stringify(body), { status });

describe('the account menu without a session route', () => {
  it('reads signed out and signs in at the discovery issuer', async () => {
    const get = answering(200, { issuer: 'https://auth.example.test' }) as typeof fetch;
    expect(await signedOutSession(get)).toEqual({
      user: null,
      signInUrl: 'https://auth.example.test/sign-in',
    });
  });

  it.each([
    ['the discovery is missing', answering(404, {})],
    ['it names no issuer', answering(200, {})],
    ['the fetch fails', async () => Promise.reject(new Error('offline'))],
  ])('still reads signed out when %s', async (_name, get) => {
    expect(await signedOutSession(get as typeof fetch)).toEqual({
      user: null,
      signInUrl: 'https://auth.agentage.io/sign-in',
    });
  });
});

describe('the account menu with the app host session', () => {
  const signIn = 'https://auth.example.test/sign-in?next=https%3A%2F%2Fexample.test%2F';

  it('maps a signed-out answer to the sign-in link', () => {
    const body = { host: { kind: 'cloud' }, signIn, signOut: null, user: null };
    expect(sessionFrom(body)).toEqual({ user: null, signInUrl: signIn });
  });

  it('maps a signed-in answer to the user and the sign-out path', () => {
    const user = { id: 'u1', email: 'a@example.test', role: 'admin' };
    const body = { signIn: null, signOut: '/shell/sign-out', user };
    expect(sessionFrom(body)).toEqual({
      user: { id: 'u1', email: 'a@example.test' },
      signInUrl: '',
      signOut: '/shell/sign-out',
    });
  });

  it.each([null, 'text', {}, { user: null, signIn: null }, { user: {}, signIn: null }])(
    'reads %j as no session answer',
    (body) => {
      expect(sessionFrom(body)).toBeNull();
    }
  );

  it('names the user by name, else email, else id', () => {
    expect(displayName({ id: 'u1', name: 'Ann', email: 'a@example.test' })).toBe('Ann');
    expect(displayName({ id: 'u1', email: 'a@example.test' })).toBe('a@example.test');
    expect(displayName({ id: 'u1' })).toBe('u1');
  });

  const dashboard = 'https://platform.agentage.io/memory';

  it('replaces the next of the host answer with the dashboard address', () => {
    const url = new URL(signInHref(sessionFrom({ signIn, user: null })!.signInUrl, dashboard));
    expect(url.origin + url.pathname).toBe('https://auth.example.test/sign-in');
    expect(url.searchParams.getAll('next')).toEqual([dashboard]);
    expect(signInHref(signIn)).toBe(signIn);
  });

  it('adds the dashboard address as next to the discovery fallback', async () => {
    const { signInUrl } = await signedOutSession(answering(404, {}) as typeof fetch);
    const url = new URL(signInHref(signInUrl, dashboard));
    expect(url.origin + url.pathname).toBe('https://auth.agentage.io/sign-in');
    expect(url.searchParams.getAll('next')).toEqual([dashboard]);
  });

  it('keeps the relative sign-in of a local app host on its own origin', () => {
    expect(signInHref('/shell/sign-in', dashboard)).toBe(
      `/shell/sign-in?next=${encodeURIComponent(dashboard)}`
    );
  });

  it('accepts only a same-origin sign-out path', () => {
    expect(sameOriginPath('/shell/sign-out')).toBe('/shell/sign-out');
    for (const value of ['//x.test', '/\\x.test', '/\t/x.test', 'https://x.test', '', null]) {
      expect(sameOriginPath(value)).toBeUndefined();
    }
  });
});
