import { DOC_NAV, parentOf, type DocNavEntry } from '../lib/docs/nav.js';
import { GUIDES } from '../lib/docs/registry.js';
import type { DocPage } from '../lib/docs/types.js';

/** The slug of an app path: the shell serves /docs/<slug>, so the path is the slug ('' = overview). */
export const slugOfPath = (path: string): string => path.replace(/^\/+|\/+$/g, '');

export const pageOfPath = (path: string): DocPage | undefined =>
  GUIDES.find((p) => p.slug === slugOfPath(path));

const FLAT: DocNavEntry[] = DOC_NAV.flatMap((g) => g.items);

/** The pages before and after one, in the order of the menu; a page with no row follows its parent. */
export const neighboursOf = (slug: string): { prev?: DocNavEntry; next?: DocNavEntry } => {
  const indexOf = (s?: string) => FLAT.findIndex((i) => i.slug === s);
  const at = indexOf(slug);
  if (at >= 0) return { prev: FLAT[at - 1], next: FLAT[at + 1] };
  const parent = indexOf(parentOf(slug)?.slug);
  return parent < 0 ? {} : { prev: FLAT[parent], next: FLAT[parent + 1] };
};
