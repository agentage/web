import { clientNavItems } from './content/clients.js';
import { connectDoc } from './content/connect.js';
import { PAGES } from './registry.js';

export interface DocNavEntry {
  label: string;
  /** The app path of the page; '' is the overview. */
  slug: string;
}

export interface DocNavGroup {
  title: string;
  items: DocNavEntry[];
}

const GROUPS: DocNavGroup[] = [
  { title: 'Get started', items: [{ label: 'Overview', slug: '' }] },
  {
    title: 'Connect to platform',
    items: [
      ...clientNavItems.map(({ label, slug = '' }) => ({ label, slug })),
      { label: connectDoc.title, slug: connectDoc.slug },
    ],
  },
  { title: 'Use your memory', items: [{ label: 'Prompt examples', slug: 'prompt-examples' }] },
  { title: 'Help', items: [{ label: 'Troubleshoot', slug: 'troubleshoot' }] },
  {
    title: 'API',
    items: [
      { label: 'MCP tools', slug: 'mcp-tools' },
      { label: 'REST API', slug: 'rest-api' },
    ],
  },
];

/** The guides with no row in the menu, each with the menu page that leads to it. */
export const UNLISTED: (DocNavEntry & { parent: string })[] = [
  { label: 'MCP server', slug: 'mcp-server', parent: 'mcp-tools' },
  { label: 'MCPs', slug: 'mcps', parent: 'connect' },
  { label: 'Connectors', slug: 'connectors', parent: 'connect' },
];

const isPublic = ({ slug }: DocNavEntry): boolean => PAGES.some((p) => p.slug === slug);
const has = (slug: string) => (g: DocNavGroup) => g.items.some((i) => i.slug === slug);

const WITH_UNLISTED = GROUPS.map((g) => ({
  ...g,
  items: [...g.items, ...UNLISTED.filter((u) => has(u.parent)(g))],
}));

const keep = (groups: DocNavGroup[], test: (item: DocNavEntry) => boolean): DocNavGroup[] =>
  groups.map((g) => ({ ...g, items: g.items.filter(test) })).filter((g) => g.items.length > 0);

/** The groups that every reader sees; package.json has a copy. */
export const DOC_NAV = keep(GROUPS, isPublic);

/** The guides with `audience: 'admin'`: rows under the switch of the admin. */
export const ADMIN_NAV = keep(WITH_UNLISTED, (item) => !isPublic(item));

/** The title of the group of a guide, also of one with no row. */
export const groupOf = (slug: string): string | undefined => WITH_UNLISTED.find(has(slug))?.title;

/** The menu page above a guide that has no row of its own. */
export const parentOf = (slug: string): DocNavEntry | undefined => {
  const parent = UNLISTED.find((u) => u.slug === slug)?.parent;
  return GROUPS.flatMap((g) => g.items).find((i) => i.slug === parent);
};
