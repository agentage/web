// The groups of the live sidebar, minus the coming-soon ones; slugs are app paths.
export interface DocNavEntry {
  label: string;
  slug: string;
}

export interface DocNavGroup {
  title: string;
  items: DocNavEntry[];
}

export const DOC_NAV: DocNavGroup[] = [
  {
    title: 'Get started',
    items: [{ label: 'Overview', slug: '' }],
  },
];
