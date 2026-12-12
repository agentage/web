import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '@agentage/components/catalog';
import { catalogGroups, HIDDEN, manifestNav, TABS } from './nav-groups.js';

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

  // One source: the list in code. WRITE_NAV=1 npx vitest run writes the manifest, a plain run checks it.
  it('agentage.app.nav in package.json equals the list in code', () => {
    const pkg = JSON.parse(readFileSync(MANIFEST, 'utf8'));
    const want = manifestNav(CATEGORIES);
    if (process.env['WRITE_NAV']) {
      pkg.agentage.app.nav = want;
      writeFileSync(MANIFEST, `${JSON.stringify(pkg, null, 2)}\n`);
    }
    expect(JSON.parse(readFileSync(MANIFEST, 'utf8')).agentage.app.nav).toEqual(want);
  });
});
