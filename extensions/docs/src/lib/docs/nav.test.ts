import { readFileSync, writeFileSync } from 'node:fs';
import { isKnownPage } from '@agentage/extension/host';
import { describe, expect, it } from 'vitest';
import { ADMIN_NAV, DOC_NAV, UNLISTED } from './nav.js';
import { REFERENCE_SLUG } from './reference/slug.js';
import { GUIDES, PAGES } from './registry.js';

const MANIFEST = new URL('../../../package.json', import.meta.url);
const manifestNav = () =>
  DOC_NAV.map((g) => ({
    title: g.title,
    items: g.items.map((i) => ({ title: i.label, path: i.slug })),
  }));

const publicUnlisted = UNLISTED.filter((u) => PAGES.some((p) => p.slug === u.slug));

// The pages with no row in the nav: the public ones, then those of an admin.
const unlistedPages = () => [
  ...publicUnlisted.map((i) => `/${i.slug}`),
  ...ADMIN_NAV.flatMap((g) => g.items.map((i) => `/${i.slug}`)),
  `/${REFERENCE_SLUG}`,
  `/${REFERENCE_SLUG}/*`,
];

// One source: DOC_NAV. WRITE_NAV=1 npx vitest run writes the manifest, a plain run checks it.
describe('agentage.app.nav', () => {
  it('equals the groups of DOC_NAV, the one source of the menu', () => {
    const pkg = JSON.parse(readFileSync(MANIFEST, 'utf8'));
    if (process.env['WRITE_NAV']) {
      pkg.agentage.app.nav = manifestNav();
      pkg.agentage.app.pages = unlistedPages();
      writeFileSync(MANIFEST, `${JSON.stringify(pkg, null, 2)}\n`);
    }
    expect(JSON.parse(readFileSync(MANIFEST, 'utf8')).agentage.app.nav).toEqual(manifestNav());
  });
});

describe('the menu and the unlisted guides', () => {
  it('hold every guide once together, and each unlisted one has a parent in the menu', () => {
    const rows = DOC_NAV.flatMap((g) => g.items.map((i) => i.slug));
    const all = [...rows, ...UNLISTED.map((u) => u.slug)];
    expect(all.sort()).toEqual(GUIDES.map((p) => p.slug).sort());
    for (const { slug, parent } of UNLISTED) expect(rows, slug).toContain(parent);
  });
});

// The key is there so the host answers 404 for any other path; the nav has no page of an admin.
describe('agentage.app.pages', () => {
  const app = () => JSON.parse(readFileSync(MANIFEST, 'utf8')).agentage.app;

  it('is declared and every doc page is a known page', () => {
    expect(app().pages).toEqual(unlistedPages());
    for (const page of GUIDES) expect(isKnownPage(app(), page.slug), page.slug).toBe(true);
    expect(isKnownPage(app(), 'reference/memory')).toBe(true);
    expect(JSON.stringify(app().nav)).not.toContain('reference');
    expect(isKnownPage(app(), 'nope')).toBe(false);
  });
});
