import { createHash } from 'node:crypto';
import { createTestContext, type PagesEntry } from '@agentage/extension';
import { describe, expect, it } from 'vitest';
import { create } from './index.js';
import { redirects, SITE } from './redirects.js';

const site = create(createTestContext());
const PAGES = ['/', '/documentation', '/downloads', '/screenshots', '/support'];

const text = (path: string) => {
  const entry = site[path];
  expect(typeof entry, path).toBe('string');
  return entry as string;
};
const typed = (path: string) => site[path] as { type: string; body: Uint8Array };
const sha256 = (body: Uint8Array) => createHash('sha256').update(body).digest('hex');
const isRedirect = (entry: PagesEntry | undefined) =>
  typeof entry === 'object' && 'redirect' in entry;

describe('the pages', () => {
  it.each(PAGES)('%s has its canonical on diffractwd.com', (path) => {
    const canonical = path === '/' ? SITE : `${SITE}${path}`;
    expect(text(path)).toContain(`<link rel="canonical" href="${canonical}"`);
    expect(text(path)).toContain('<meta name="robots" content="index, follow"');
  });

  it('serves the machine files with the same text on every host', () => {
    expect(text('/robots.txt')).toBe(`User-Agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
    const urls = [...text('/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(urls.sort()).toEqual(PAGES.map((p) => (p === '/' ? SITE : `${SITE}${p}`)).sort());
  });

  it('does not serve the closed pages of the old source or the twin of the 404 page', () => {
    expect(text('/404')).toContain('<meta name="robots" content="noindex"');
    for (const path of ['/_not-found', '/design-system', '/health', '/manual'])
      expect(site[path], path).toBeUndefined();
  });

  it.each(PAGES)('%s loads the analytics tag and its start file, no inline start code', (path) => {
    expect(text(path)).toContain('src="https://www.googletagmanager.com/gtag/js?id=G-17SR60QPS0"');
    expect(text(path)).toContain('src="/ga.js"');
    expect(text(path)).not.toContain("gtag('config'");
  });

  it('starts the same property that the tag loads', () => {
    expect(text('/ga.js')).toContain("gtag('config', 'G-17SR60QPS0')");
  });

  it('links the installer with a plain anchor: a client link would prefetch a 404', () => {
    expect(text('/')).toContain('href="/downloads/diffractwd.exe"');
    const data = Object.keys(site).filter((path) => path.endsWith('.js'));
    const chunks = data.map((path) => text(path)).join('\n');
    expect(chunks).not.toContain('/downloads/diffractwd.exe');
  });
});

describe('the files', () => {
  const EXE = '7ab798d777b7758362a91864d7e5c14eb41673eb10d44f249ae801adf1c7558e';
  const BIN = 'dd96e4989e782ecaad34f24a9869252c3b49858320524a8b12cdbd04e8e3ec91';
  const SRC = '5e30fd9f00d7edbe624d4cedaf69002da8a8ebd21080b67f37eae315c07feaf7';

  it('keeps the bytes of the three downloads', () => {
    expect(sha256(site['/downloads/diffractwd.exe'] as Uint8Array)).toBe(EXE);
    expect(sha256(typed('/downloads/diffractwd_bin.zip').body)).toBe(BIN);
    expect(sha256(typed('/downloads/diffractwd_src.zip').body)).toBe(SRC);
  });

  it('types the files that the path does not type', () => {
    expect(typed('/downloads/diffractwd_bin.zip').type).toBe('application/zip');
    expect(typed('/downloads/diffractwd_src.zip').type).toBe('application/zip');
    expect(typed('/apple-icon').type).toBe('image/png');
    expect([...typed('/apple-icon').body.subarray(1, 4)]).toEqual([...Buffer.from('PNG')]);
  });
});

describe('the redirects', () => {
  it.each([
    ['/news', '/support'],
    ['/news.html', '/support'],
    ['/license', '/support'],
    ['/license.html', '/support'],
    ['/support.html', '/support'],
    ['/about', '/documentation'],
    ['/about.html', '/documentation'],
    ['/quick_manual', '/documentation'],
    ['/quick_manual.html', '/documentation'],
    ['/quick-manual', '/documentation'],
    ['/quick-manual.html', '/documentation'],
    ['/screenshots.html', '/screenshots'],
    ['/downloads.html', '/downloads'],
    ['/index.html', '/'],
    ['/manual/index.html', '/documentation'],
    ['/screenshots/index.html', '/screenshots'],
    ['/documentation/', '/documentation'],
    ['/downloads/', '/downloads'],
    ['/screenshots/', '/screenshots'],
    ['/support/', '/support'],
  ])('%s goes to %s', (old, target) => {
    expect(site[old]).toEqual({ redirect: `${SITE}${target}` });
  });

  it('has only these 20, and each one ends on a page', () => {
    expect(Object.keys(redirects)).toHaveLength(20);
    for (const entry of Object.values(redirects)) {
      const { pathname, origin } = new URL((entry as { redirect: string }).redirect);
      expect(origin).toBe(SITE);
      expect(isRedirect(site[pathname])).toBe(false);
      expect(text(pathname)).toContain('<!DOCTYPE html>');
    }
  });
});
