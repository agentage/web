import { NavHeading, NavItem, NavList } from '@agentage/components/nav-list';
import type { MouseEvent } from 'react';
import { ADMIN_NAV, type DocNavEntry, type DocNavGroup } from '../../lib/docs/nav.js';
import { REFERENCE_SLUG } from '../../lib/docs/reference/slug.js';
import { referenceSlug, SOURCES } from '../../lib/docs/reference/sources.js';
import { LockIcon } from './badges.js';

const rowsOf = (admin: boolean): DocNavEntry[] =>
  SOURCES.filter((s) => s.admin === admin).map((s) => ({
    label: s.label,
    slug: referenceSlug(s.id),
  }));

// The switch above the rows has the same text, so this group shows no heading.
const REFERENCE_TITLE = 'API reference';

const GROUPS: (DocNavGroup & { locked?: boolean })[] = [
  {
    title: REFERENCE_TITLE,
    items: [{ label: 'Introduction', slug: REFERENCE_SLUG }, ...rowsOf(false)],
  },
  { title: 'Admin APIs', items: rowsOf(true), locked: true },
  ...ADMIN_NAV,
];

type Go = (path: string) => void;

const isPlainClick = (e: MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0);

const Row = ({ item, slug, go }: { item: DocNavEntry; slug: string; go: Go }) => (
  <NavItem
    depth={1}
    href={`/docs/${item.slug}`}
    current={slug === item.slug}
    onClick={(e) => {
      if (!isPlainClick(e)) return;
      e.preventDefault();
      go(item.slug);
    }}
  >
    {item.label}
  </NavItem>
);

const Heading = ({ title, locked }: { title: string; locked?: boolean }) => (
  <NavHeading>
    <span className="flex items-center gap-2">
      {title}
      {locked && <LockIcon />}
    </span>
  </NavHeading>
);

const groupsFor = (query: string) => {
  const wanted = query.trim().toLowerCase();
  const keep = (i: DocNavEntry) => i.label.toLowerCase().includes(wanted);
  return GROUPS.map((g) => ({ ...g, items: g.items.filter(keep) })).filter((g) => g.items.length);
};

// The rows that only an admin sees; the search of the shell filters them as it filters its own.
export default function AdminRows({ slug, query, go }: { slug: string; query: string; go: Go }) {
  return groupsFor(query).map(({ title, items, locked }) => (
    <nav key={title} aria-label={title}>
      {title !== REFERENCE_TITLE && <Heading title={title} {...(locked && { locked })} />}
      <NavList>
        {items.map((i) => (
          <Row key={i.slug} item={i} slug={slug} go={go} />
        ))}
      </NavList>
    </nav>
  ));
}
