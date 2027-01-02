import { DOCS_ORIGIN } from './constants.js';
import { docUrl } from './doc-urls.js';
import type { DocPage } from './types.js';

export type PageMeta = { title: string; description: string; canonical: string };
export type PageHead = Pick<DocPage, 'slug' | 'title' | 'lede'>;

/** The head values of one docs page: the title, the lede as description, the canonical address. */
export const pageMeta = ({ slug, title: name, lede }: PageHead): PageMeta => {
  const title = slug === '' ? 'Docs - Agentage Memory' : `${name} - docs - Agentage Memory`;
  return { title, description: lede, canonical: docUrl(DOCS_ORIGIN, slug) };
};
