import generated from '../generated/docs.json';

// The docs text comes from extensions/docs at build time (scripts/gen-docs.mjs).
export const docPages = () => generated.pages;
export const docTools = () => generated.tools;
export const legacyNote = () => generated.legacyNote;
export const authNote = () => generated.authNote;

export const getDocsMarkdown = (docsBase: string): string =>
  generated.markdown.replaceAll('__DOCS_ORIGIN__', docsBase);

/** Absolute URL of a doc page under `base` ('' is the index). */
export const docUrl = (base: string, slug: string): string =>
  slug === '' ? base : `${base.replace(/\/+$/, '')}/${slug}`;

/** Absolute URL of a doc page's markdown mirror under `base`. */
export const docMdUrl = (base: string, slug: string): string =>
  // The index mirror is a host-root route (/docs.md) on both the apex and the docs host.
  slug === '' ? `${new URL(base).origin}/docs.md` : `${docUrl(base, slug)}.md`;
