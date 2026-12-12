import type { PageLink } from '@agentage/extension/app';
import { isPatternCategory, PATTERNS_SLUG, type CategoryEntry } from '@agentage/components/catalog';

export interface NavSection {
  title: string;
  items: { title: string; path: string }[];
}

export const TABS: PageLink[] = [
  { title: 'Components', path: '' },
  { title: 'Patterns', path: 'patterns' },
  { title: 'Getting started', path: 'install' },
];

// The internal review category is not listed: its pages stay out of the manifest.
export const HIDDEN = new Set(['review']);

const GUIDES: NavSection = {
  title: 'Guides',
  items: [
    { title: 'Overview', path: '' },
    { title: 'Getting started', path: 'install' },
    { title: 'Theming', path: 'install/theming' },
  ],
};

/** One group per registry category, one item per component page. */
export const catalogGroups = (categories: CategoryEntry[]): NavSection[] =>
  categories
    .filter((category) => category.components.length > 0 && !HIDDEN.has(category.slug))
    .map((category) => ({
      title: category.label,
      items: [
        ...(isPatternCategory(category) ? [{ title: 'All patterns', path: PATTERNS_SLUG }] : []),
        ...category.components.map((component) => ({
          title: component.name,
          path: `${category.slug}/${component.slug}`,
        })),
      ],
    }));

/** The whole left navigation, the value of `agentage.app.nav`: guides, components, then patterns. */
export const manifestNav = (categories: CategoryEntry[]): NavSection[] => [
  GUIDES,
  ...catalogGroups(categories.filter((c) => !isPatternCategory(c))),
  ...catalogGroups(categories.filter(isPatternCategory)),
];

/** The page the Patterns tab opens on: the first pattern. */
export const firstPattern = (categories: CategoryEntry[]): string | undefined =>
  catalogGroups(categories.filter(isPatternCategory))[0]?.items[1]?.path;
