import { DOCS_ORIGIN } from './constants.js';
import { docUrl } from './markdown.js';
import { getDoc } from './registry.js';

export type PageMeta = { title: string; description: string; canonical: string };

/** The head values of one docs page: the title, the lede as description, the canonical address. */
export const pageMeta = (slug: string): PageMeta => {
  const page = getDoc(slug);
  if (!page) throw new Error(`no docs page /${slug}`);
  const title = slug === '' ? 'Docs - Agentage Memory' : `${page.title} - docs - Agentage Memory`;
  return { title, description: page.lede, canonical: docUrl(DOCS_ORIGIN, slug) };
};
