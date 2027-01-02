import { useAppShell, type PageLink } from '@agentage/extension/app';
import { Alert } from '@agentage/components/alert';
import { lazy, Suspense, useEffect } from 'react';
import { isReferenceSlug, REFERENCE_SLUG } from '../lib/docs/reference/slug.js';
import { AdminNav } from './admin-nav.js';
import { DocPageView } from './doc-page.js';
import { HEADER_ACTIONS } from './header-links.js';
import { NotFound } from './not-found.js';
import { applyPageMeta } from './page-meta.js';
import { pageOfPath, slugOfPath } from './route.js';
import { useAdminView } from './use-admin-view.js';

// The contracts are large and only for an admin, so no other reader loads them.
const ReferenceView = lazy(() => import('./reference/reference-view.js'));

const SECTIONS: PageLink[] = [
  { title: 'Guides', path: '' },
  { title: 'API reference', path: REFERENCE_SLUG },
];

// The library buttons keep the arrow pointer and show a code copy button on hover only.
const CONTROLS =
  'contents [&_button:not(:disabled)]:cursor-pointer [&_[data-slot=code-block]>button]:top-1 [&_[data-slot=code-block]>button]:opacity-100';

type PageProps = { slug: string; go: (path: string) => void };

const Guide = ({ slug, go }: PageProps) => {
  const page = pageOfPath(slug);
  useEffect(() => {
    if (page) applyPageMeta(page);
  }, [page]);
  if (page) return <DocPageView key={page.slug} page={page} go={go} />;
  return (
    <Alert role="note" title="No such page">
      Pick a page in the navigation.
    </Alert>
  );
};

const isAdminOnly = (slug: string): boolean =>
  isReferenceSlug(slug) || pageOfPath(slug)?.audience === 'admin';

const Page = ({ slug, go, view }: PageProps & { view: ReturnType<typeof useAdminView> }) => {
  if (isAdminOnly(slug) && view.pending) return null;
  if (isAdminOnly(slug) && !view.on) return <NotFound go={go} />;
  if (!isReferenceSlug(slug)) return <Guide slug={slug} go={go} />;
  return (
    <Suspense fallback={null}>
      <ReferenceView slug={slug} go={go} />
    </Suspense>
  );
};

// The two sections in the header, while the admin view is on.
const useSections = (on: boolean) => {
  const { setPages } = useAppShell();
  useEffect(() => {
    if (!on) return;
    setPages(SECTIONS);
    return () => setPages(null);
  }, [on, setPages]);
};

// The docs in the shell; nav.test.ts keeps the groups of the sidebar equal to DOC_NAV.
export default function App() {
  const { route, navigate, setActions } = useAppShell();
  const view = useAdminView();
  const slug = slugOfPath(route.path);
  const { canSwitch, on, set } = view;
  useEffect(() => setActions(HEADER_ACTIONS));
  useSections(on);
  return (
    <>
      {canSwitch && (
        <AdminNav slug={slug} query={route.query['q'] ?? ''} on={on} onChange={set} go={navigate} />
      )}
      <div className={CONTROLS}>
        <Page slug={slug} go={navigate} view={view} />
      </div>
    </>
  );
}
