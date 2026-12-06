import { DOC_NAV, type DocNavEntry } from '../lib/docs/nav.js';
import { getDoc } from '../lib/docs/registry.js';
import type { DocPage } from '../lib/docs/types.js';

/** The slug of an app path: the shell serves /docs/<slug>, so the path is the slug ('' = overview). */
export const slugOfPath = (path: string): string => path.replace(/^\/+|\/+$/g, '');

export const pageOfPath = (path: string): DocPage | undefined => getDoc(slugOfPath(path));

const FLAT: DocNavEntry[] = DOC_NAV.flatMap((g) => g.items);

export const groupOf = (slug: string): string | undefined =>
  DOC_NAV.find((g) => g.items.some((i) => i.slug === slug))?.title;

/** The pages before and after one, in the order of the navigation. */
export const neighboursOf = (slug: string): { prev?: DocNavEntry; next?: DocNavEntry } => {
  const at = FLAT.findIndex((i) => i.slug === slug);
  return at < 0 ? {} : { prev: FLAT[at - 1], next: FLAT[at + 1] };
};
