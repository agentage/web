import { describe, expect, it } from 'vitest';
import { DOC_NAV } from './nav.js';
import { getDoc, PAGES } from './registry.js';

describe('the page registry', () => {
  it('every page has a title, a lede and sections with unique ids', () => {
    for (const p of PAGES) {
      expect(p.title && p.lede).toBeTruthy();
      const ids = p.sections.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('finds a page by slug; the overview has the empty slug', () => {
    expect(getDoc('')?.title).toBe('Agentage Memory');
    expect(getDoc('cli')).toBeUndefined();
  });

  it('every slug is used once', () => {
    const slugs = PAGES.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('the navigation lists every page of the registry once', () => {
    const slugs = DOC_NAV.flatMap((g) => g.items.map((i) => i.slug));
    expect(slugs.sort()).toEqual(PAGES.map((p) => p.slug).sort());
  });
});
