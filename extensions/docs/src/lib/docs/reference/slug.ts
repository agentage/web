/** The slug of the introduction; the host owns `/api`, so the pages are not under `api`. */
export const REFERENCE_SLUG = 'reference';

export const isReferenceSlug = (slug: string): boolean =>
  slug === REFERENCE_SLUG || slug.startsWith(`${REFERENCE_SLUG}/`);
