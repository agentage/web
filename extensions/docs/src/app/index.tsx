import { useAppShell } from '@agentage/extension/app';
import { Alert } from '@agentage/components/alert';
import { useEffect } from 'react';
import { DocPageView } from './doc-page.js';
import { HEADER_ACTIONS } from './header-links.js';
import { applyPageMeta } from './page-meta.js';
import { pageOfPath } from './route.js';

// The live docs in the shell: the groups of the live sidebar are `agentage.app.nav` in package.json
// (nav.test.ts keeps it equal to DOC_NAV). No setPages: one section link would repeat the brand.
export default function App() {
  const shell = useAppShell();
  const { route, navigate, setActions } = shell;
  useEffect(() => setActions(HEADER_ACTIONS));
  const page = pageOfPath(route.path);
  useEffect(() => {
    if (page) applyPageMeta(page.slug);
  }, [page]);
  return (
    <>
      {page ? (
        <DocPageView key={page.slug} page={page} go={navigate} />
      ) : (
        <Alert role="note" title="No such page">
          Pick a page in the navigation.
        </Alert>
      )}
    </>
  );
}
