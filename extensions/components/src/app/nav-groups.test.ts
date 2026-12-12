import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CATEGORIES, redirectedPath } from '@agentage/components/catalog';
import { isKnownPage } from '@agentage/extension/host';
import { catalogGroups, HIDDEN, manifestNav, TABS } from './nav-groups.js';
import { PAGES } from './old-pages.js';

const MANIFEST = new URL('../../package.json', import.meta.url);

describe('the left navigation', () => {
  it('has one group per category but the hidden one, and the guides first', () => {
    const nav = manifestNav(CATEGORIES);
    expect(nav[0]?.title).toBe('Guides');
    const hidden = CATEGORIES.filter((c) => HIDDEN.has(c.slug));
    expect(hidden.map((c) => c.slug)).toEqual([...HIDDEN]);
    const shown = CATEGORIES.filter((c) => c.components.length > 0 && !HIDDEN.has(c.slug));
    const titles = nav.slice(1).map((g) => g.title);
    expect(titles).toHaveLength(shown.length);
    expect(new Set(titles)).toEqual(new Set(shown.map((c) => c.label)));
    for (const c of hidden) expect(titles).not.toContain(c.label);
    const [first] = catalogGroups(CATEGORIES);
    expect(first?.items[0]?.path).toMatch(/^[a-z-]+$/);
    expect(first?.items[1]?.path).toMatch(/^[a-z-]+\/[a-z-]+$/);
  });

  it('lists the three section tabs', () => {
    expect(TABS.map((t) => [t.title, t.path])).toEqual([
      ['Components', ''],
      ['Patterns', 'patterns'],
      ['Getting started', 'install'],
    ]);
    // Every tab is a declared page: the shell shows "not found" on a primary host for any other path.
    const pages = new Set(manifestNav(CATEGORIES).flatMap((g) => g.items.map((i) => i.path)));
    for (const tab of TABS) expect(pages.has(tab.path), tab.path).toBe(true);
  });

  // One source: the lists in code. WRITE_NAV=1 npx vitest run writes the manifest, a plain run checks it.
  it('agentage.app.nav and pages in package.json equal the lists in code', () => {
    const pkg = JSON.parse(readFileSync(MANIFEST, 'utf8'));
    const want = manifestNav(CATEGORIES);
    if (process.env['WRITE_NAV']) {
      pkg.agentage.app.nav = want;
      pkg.agentage.app.pages = PAGES;
      writeFileSync(MANIFEST, `${JSON.stringify(pkg, null, 2)}\n`);
    }
    const { app } = JSON.parse(readFileSync(MANIFEST, 'utf8')).agentage;
    expect(app.nav).toEqual(want);
    expect(app.pages).toEqual(PAGES);
  });
});

describe('the pages with no navigation row', () => {
  const nav = manifestNav(CATEGORIES);
  const paths = new Set(nav.flatMap((g) => g.items.map((i) => i.path)));
  const app = { nav, pages: PAGES };

  it('open the old Theming address and no unknown path', () => {
    expect(isKnownPage(app, 'theming')).toBe(true);
    expect(isKnownPage(app, 'install/theming')).toBe(true);
    expect(isKnownPage(app, 'nope')).toBe(false);
    expect(isKnownPage(app, 'forms/nope')).toBe(false);
    expect(isKnownPage(app, 'cards/nope')).toBe(false);
  });

  it('send every entry to a navigation page', () => {
    for (const entry of PAGES.filter((e) => !e.endsWith('*') && e !== '/theming')) {
      const to = redirectedPath(`/components/${entry.slice(1)}`).replace('/components/', '');
      expect(paths.has(to.split('#')[0] ?? ''), entry).toBe(true);
    }
  });

  it('cover every address that the library redirects', () => {
    const file = '@agentage/components/dist/catalog/lib/redirects.js';
    const source = readFileSync(new URL(`../../node_modules/${file}`, import.meta.url), 'utf8');
    const keys = [...source.matchAll(/^\t"([a-z0-9/-]+)": "/gm)].map((m) => m[1] ?? '');
    expect(keys.length).toBeGreaterThan(90);
    for (const key of keys) expect(isKnownPage(app, key), key).toBe(true);
  });
});
