import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '@agentage/components/catalog';
import { catalogGroups, navFor, TABS } from './nav-groups.js';

describe('the left navbar groups', () => {
  it('has one group per registry category and one item per component', () => {
    const groups = catalogGroups(CATEGORIES);
    expect(groups.map((g) => g.title)).toEqual(CATEGORIES.map((c) => c.label));
    for (const [i, group] of groups.entries()) {
      expect(group.items.map((item) => item.title)).toEqual(
        CATEGORIES[i]?.components.map((c) => c.name)
      );
    }
    expect(groups[0]?.items[0]?.path).toMatch(/^[a-z-]+\/[a-z-]+$/);
  });

  it('lists the three section tabs and no Theming tab', () => {
    expect(TABS.map((t) => [t.title, t.path])).toEqual([
      ['Components', ''],
      ['Patterns', 'patterns'],
      ['Getting started', 'install'],
    ]);
  });

  it('shows the Guides group on install and install/theming', () => {
    expect(navFor('install', CATEGORIES)).toEqual(navFor('/install/theming', CATEGORIES));
    const guides = navFor('install', CATEGORIES);
    expect(guides.map((g) => g.title)).toEqual(['Guides']);
    expect(guides[0]?.items.map((i) => i.path)).toEqual(['install', 'install/theming']);
  });

  it('keeps Patterns out of the Components navbar and gives it its own', () => {
    const components = navFor('', CATEGORIES);
    expect(components.map((g) => g.title)).not.toContain('Patterns');
    expect(components.length).toBe(catalogGroups(CATEGORIES).length - 1);
    expect(navFor('forms/button', CATEGORIES)).toEqual(components);
    for (const path of ['patterns', 'patterns/list-page']) {
      const patterns = navFor(path, CATEGORIES);
      expect(patterns.map((g) => g.title)).toEqual(['Patterns']);
      expect(patterns[0]?.items.every((i) => i.path.startsWith('patterns/'))).toBe(true);
    }
  });
});

describe('the search text in ?q=', () => {
  it('keeps the groups and items that match, over the guides and the catalog', () => {
    const groups = navFor('', CATEGORIES, 'THEM');
    expect(groups.map((g) => g.title)).toEqual(['Guides']);
    expect(groups[0]?.items.map((i) => i.path)).toEqual(['install/theming']);
    const forms = navFor('', CATEGORIES, 'forms');
    expect(forms.map((g) => g.title)).toContain('Forms');
    expect(forms.find((g) => g.title === 'Forms')?.items.length).toBe(
      CATEGORIES.find((c) => c.slug === 'forms')?.components.length
    );
    expect(navFor('', CATEGORIES, 'no-such-component-xyz')).toEqual([]);
    expect(navFor('install', CATEGORIES, '  ')).toEqual(navFor('install', CATEGORIES));
  });
});
