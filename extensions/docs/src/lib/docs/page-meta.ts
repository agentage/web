import { DOCS_ORIGIN } from './constants.js';
import { docUrl } from './markdown.js';
import meta from './page-meta.json' with { type: 'json' };

export type PageMeta = { title: string; description: string; canonical: string };

/** The head values of one docs page: the title and description captured from the live
 * site on 2026-12-06, and the canonical address in the platform form. */
export const pageMeta = (slug: string): PageMeta => {
  const page = meta.pages[slug as keyof typeof meta.pages];
  if (!page) throw new Error(`no captured meta for /${slug}`);
  return { title: page.title, description: page.description, canonical: docUrl(DOCS_ORIGIN, slug) };
};
