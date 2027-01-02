import { useEffect } from 'react';
import { EXTENSIONS } from '../../lib/docs/reference/extensions.js';
import { REFERENCE_SLUG } from '../../lib/docs/reference/slug.js';
import { headOf, INTRO_HEAD, sourceOfSlug } from '../../lib/docs/reference/sources.js';
import { NotFound } from '../not-found.js';
import { applyPageMeta } from '../page-meta.js';
import { ExtensionPage } from './extension-page.js';
import { Intro } from './intro.js';

type Props = { slug: string; go: (path: string) => void };

// The pages of the API reference, drawn from the contracts; the app opens them only for an admin.
export default function ReferenceView({ slug, go }: Props) {
  const source = sourceOfSlug(slug);
  useEffect(() => {
    if (slug === REFERENCE_SLUG) applyPageMeta(INTRO_HEAD);
    else if (source) applyPageMeta(headOf(source));
  }, [slug, source]);
  if (slug === REFERENCE_SLUG) return <Intro extensions={EXTENSIONS} go={go} />;
  const extension = EXTENSIONS.find((e) => e.id === source?.id);
  if (!extension) return <NotFound go={go} />;
  return <ExtensionPage key={extension.id} extension={extension} go={go} />;
}
