import { readFileSync, writeFileSync } from 'node:fs';
import { isKnownPage } from '@agentage/extension/host';
import { describe, expect, it } from 'vitest';
import { DOC_NAV } from './nav.js';
import { PAGES } from './registry.js';

const MANIFEST = new URL('../../../package.json', import.meta.url);
const manifestNav = () =>
  DOC_NAV.map((g) => ({
    title: g.title,
    items: g.items.map((i) => ({ title: i.label, path: i.slug })),
  }));

// One source: DOC_NAV. WRITE_NAV=1 npx vitest run writes the manifest, a plain run checks it.
describe('agentage.app.nav', () => {
  it('equals the groups of DOC_NAV, so every doc page is declared once', () => {
    const pkg = JSON.parse(readFileSync(MANIFEST, 'utf8'));
    if (process.env['WRITE_NAV']) {
      pkg.agentage.app.nav = manifestNav();
      writeFileSync(MANIFEST, `${JSON.stringify(pkg, null, 2)}\n`);
    }
    expect(JSON.parse(readFileSync(MANIFEST, 'utf8')).agentage.app.nav).toEqual(manifestNav());
  });
});

// The key is there so the host answers 404 for any other path; every page is in the nav, so the list is empty.
describe('agentage.app.pages', () => {
  const app = () => JSON.parse(readFileSync(MANIFEST, 'utf8')).agentage.app;

  it('is declared and every doc page is a known page', () => {
    expect(app().pages).toEqual([]);
    for (const page of PAGES) expect(isKnownPage(app(), page.slug), page.slug).toBe(true);
    expect(isKnownPage(app(), 'nope')).toBe(false);
  });
});
