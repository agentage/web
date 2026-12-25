import { existsSync, readdirSync } from 'node:fs';
import { createTestContext, type PagesEntry } from '@agentage/extension';
import { describe, expect, it } from 'vitest';
import { create } from './index.js';

const SITE = 'https://vreshch.com';
const base = createTestContext();
const siteWith = (publicOrigin: string) =>
  create({
    ...base,
    extension: { ...base.extension, origin: 'https://vreshch.example.test' },
    settings: { publicOrigin },
  });
const site = siteWith(SITE);
const entries = Object.entries(site);
const isRedirect = (entry: PagesEntry): entry is { redirect: string } =>
  typeof entry === 'object' && 'redirect' in entry;
const pages = entries.filter(
  (e): e is [string, string] => typeof e[1] === 'string' && e[1].startsWith('<!DOCTYPE html>')
);
const text = (path: string) => {
  const entry = site[path];
  expect(typeof entry, path).toBe('string');
  return entry as string;
};
const named = (pattern: RegExp) =>
  new Set(pages.flatMap(([, html]) => [...html.matchAll(pattern)].map((m) => m[1] ?? '')));

const slugs = readdirSync('site/src/content/blog');
const locs = [...text('/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(
  (m) => new URL(m[1] ?? '').pathname
);

describe('the pages of vreshch.com', () => {
  it('has a page for each post and each sitemap entry', () => {
    expect(slugs.length).toBeGreaterThanOrEqual(13);
    for (const slug of slugs) expect(text(`/blog/${slug}`)).toContain('"@type":"BlogPosting"');
    expect(locs.length).toBeGreaterThanOrEqual(49);
    for (const path of locs) expect(text(path)).toContain('<h1');
  });

  it('names the real domain as canonical on each page, whatever host serves it', () => {
    for (const path of locs)
      expect(text(path), path).toContain(
        `<link rel="canonical" href="${SITE}${path === '/' ? '' : path}"`
      );
  });

  it('is open to crawlers: no noindex but on the 404 page', () => {
    const closed = pages.filter(([, html]) => /name="robots" content="noindex/.test(html));
    expect(closed.map(([path]) => path)).toEqual(['/404']);
    expect(text('/robots.txt')).toContain('Allow: /');
    expect(text('/robots.txt')).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  });

  it('has its own 404 page and no twin or internal page that answers 200', () => {
    expect(text('/404')).toContain('This page could not be found.');
    for (const path of ['/_not-found', '/design-system']) expect(site[path]).toBeUndefined();
  });

  it('types the feed and lists the posts in it and in llms.txt', () => {
    const feed = site['/rss.xml'] as { type: string; body: string };
    expect(feed.type).toBe('application/rss+xml');
    expect(feed.body.match(/<item>/g)?.length).toBeGreaterThanOrEqual(13);
    expect(text('/llms.txt')).toContain(`${SITE}/blog/everything-is-code`);
    expect(JSON.parse(text('/manifest.webmanifest'))).toMatchObject({ short_name: 'Vreshch' });
  });
});

describe('the files behind the pages', () => {
  it('has every image, script and style a page names', () => {
    const files = [
      ...named(/(\/_img\/[^"\s,]+\.webp)/g),
      ...named(/(?:src|href)="(\/[^"?#]+\.[a-z0-9]+)(?:\?[^"]*)?"/g),
    ];
    expect(files.length).toBeGreaterThan(100);
    expect(files.filter((path) => site[path] === undefined)).toEqual([]);
  });

  it('links no page that does not exist', () => {
    const links = [...named(/href="(\/[^"?#.]*)"/g)];
    expect(links.length).toBeGreaterThan(30);
    expect(links.filter((path) => site[path] === undefined)).toEqual([]);
  });

  it('has each share image', () => {
    const images = [...named(/property="og:image" content="https:\/\/vreshch\.com([^"]+)"/g)];
    expect(images.length).toBeGreaterThan(10);
    expect(images.filter((path) => !existsSync(`site/public${path}`))).toEqual([]);
  });
});

describe('the redirects', () => {
  it.each([
    ['/cv', '/interests'],
    ['/cv.html', '/interests'],
    ['/chemistry-js', '/projects'],
    ['/chemistry-js.html', '/projects'],
    ['/interests.html', '/interests'],
    ['/projects.html', '/projects'],
    ['/contacts.html', '/contacts'],
    ['/support.html', '/support'],
    ['/index.html', '/'],
    ['/blog/', '/blog'],
    ['/blog/everything-is-code/', '/blog/everything-is-code'],
  ])('sends %s to %s on the public origin', (from, to) => {
    expect(site[from]).toEqual({ redirect: SITE + to });
  });

  it('gives each page one slash twin, and none to a file or the 404 page', () => {
    const slashed = entries.filter(([path]) => path !== '/' && path.endsWith('/'));
    // A post with a future publishAt has a page before the sitemap lists it.
    const known = new Set([...locs, ...slugs.map((slug) => `/blog/${slug}`)]);
    known.delete('/');
    expect(slashed.map(([path]) => path.slice(0, -1)).sort()).toEqual([...known].sort());
  });

  it('follows the publicOrigin setting', () => {
    const local = Object.values(siteWith('http://localhost:4280')).filter(isRedirect);
    expect(local.length).toBeGreaterThan(50);
    expect(local.every((e) => e.redirect.startsWith('http://localhost:4280/'))).toBe(true);
  });
});
