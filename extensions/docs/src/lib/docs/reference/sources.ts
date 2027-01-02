import type { RefSource } from './reference.types.js';
import { REFERENCE_SLUG } from './slug.js';
import sources from './sources.json' with { type: 'json' };

// The list of the extensions with no contract data.
export const SOURCES: RefSource[] = sources;

export const referenceSlug = (id: string): string => `${REFERENCE_SLUG}/${id}`;

export const sourceOfSlug = (slug: string): RefSource | undefined =>
  SOURCES.find((s) => referenceSlug(s.id) === slug);

export const baseUrlOf = ({ host, id }: RefSource): string => `https://${host}/api/${id}`;

export const contractUrlOf = (source: RefSource): string => `${baseUrlOf(source)}/openapi.json`;

export const INTRO_HEAD = {
  slug: REFERENCE_SLUG,
  title: 'API reference',
  lede: 'Every REST route and MCP tool of the platform. Each extension has its own page, made from its contract file.',
};

/** The title and the description of the page of one extension. */
export const headOf = ({ id, label, text }: RefSource) => ({
  slug: referenceSlug(id),
  title: `${label} API`,
  lede: text,
});
