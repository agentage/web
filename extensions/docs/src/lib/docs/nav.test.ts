import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DOC_NAV } from './nav.js';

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
