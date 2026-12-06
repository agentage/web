import { pageMeta } from '../lib/docs/page-meta.js';

/** Writes the head of the open docs page: the title, one description meta, one canonical
 * link. Existing elements are updated in place, so navigation replaces and never appends. */
export const applyPageMeta = (slug: string): void => {
  const { title, description, canonical } = pageMeta(slug);
  document.title = title;
  const head = document.head;
  const describe =
    head.querySelector<HTMLMetaElement>('meta[name="description"]') ??
    head.appendChild(document.createElement('meta'));
  describe.setAttribute('name', 'description');
  describe.setAttribute('content', description);
  const link =
    head.querySelector<HTMLLinkElement>('link[rel="canonical"]') ??
    head.appendChild(document.createElement('link'));
  link.setAttribute('rel', 'canonical');
  link.setAttribute('href', canonical);
};
