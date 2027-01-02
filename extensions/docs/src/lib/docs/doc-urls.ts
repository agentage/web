/** The canonical URL of a page: the overview is the origin itself, any other page `/<slug>`. */
export const docUrl = (origin: string, slug: string): string =>
  slug === '' ? origin : `${origin}/${slug}`;

/** The name of the markdown mirror of a page: the overview has no slug of its own. */
export const mirrorOf = (slug: string): string => slug || 'overview';

export const docMdUrl = (origin: string, slug: string): string => `${origin}/${mirrorOf(slug)}.md`;

const GUIDE_LINK = /\]\(\/docs(?:\/([a-z0-9-]+))?\)/g;

/** An agent reads a mirror away from the site: each link to a guide becomes the address of its mirror. */
export const withMirrorLinks = (md: string, origin: string): string =>
  md.replace(GUIDE_LINK, (_, slug = '') => `](${docMdUrl(origin, slug)})`);
