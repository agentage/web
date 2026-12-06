import type { NavSection, PageLink } from '@agentage/extension/app';
import { isPatternCategory, PATTERNS_SLUG, type CategoryEntry } from '@agentage/components/catalog';

export const TABS: PageLink[] = [
  { title: 'Components', path: '' },
  { title: 'Patterns', path: 'patterns' },
  { title: 'Getting started', path: 'install' },
];

// Theming sits under install so the shell keeps Getting started as the active tab.
const GUIDES: NavSection[] = [
  {
    title: 'Guides',
    items: [
      { title: 'Getting started', path: 'install' },
      { title: 'Theming', path: 'install/theming' },
    ],
  },
];

/** One group per registry category, one item per component page. */
export const catalogGroups = (categories: CategoryEntry[]): NavSection[] =>
  categories
    .filter((category) => category.components.length > 0)
    .map((category) => ({
      title: category.label,
      items: category.components.map((component) => ({
        title: component.name,
        path: `${category.slug}/${component.slug}`,
      })),
    }));

/** The groups whose title or items match the search text; a matching group title keeps its items. */
export const filterGroups = (groups: NavSection[], query: string): NavSection[] => {
  const text = query.trim().toLowerCase();
  if (!text) return groups;
  const has = (value: string): boolean => value.toLowerCase().includes(text);
  return groups.flatMap((group) => {
    const items = has(group.title)
      ? group.items
      : group.items.filter((item) => has(item.title) || has(item.path));
    return items.length > 0 ? [{ title: group.title, items }] : [];
  });
};

const section = (page: string): string => page.replace(/^\/+/, '').split('/')[0] ?? '';

/** The left navbar of the open section: guides, patterns or components; a search spans all of them. */
export const navFor = (page: string, categories: CategoryEntry[], query = ''): NavSection[] => {
  const patterns = catalogGroups(categories.filter(isPatternCategory));
  const components = catalogGroups(categories.filter((c) => !isPatternCategory(c)));
  if (query.trim()) return filterGroups([...GUIDES, ...components, ...patterns], query);
  const root = section(page);
  if (root === 'install' || root === 'theming') return GUIDES;
  return root === PATTERNS_SLUG ? patterns : components;
};
