import { Region, useAppShell, type NavSection } from '@agentage/extension/app';
import { Alert } from '@agentage/components/alert';
import { useEffect } from 'react';
import { DOC_NAV } from '../lib/docs/nav.js';
import { DocPageView } from './doc-page.js';
import { HeaderLinks } from './header-links.js';
import { applyPageMeta } from './page-meta.js';
import { setShellNav } from './lib/shell-nav.js';
import { pageOfPath } from './route.js';

const NAV: NavSection[] = DOC_NAV.map((g) => ({
  title: g.title,
  items: g.items.map((i) => ({ title: i.label, path: i.slug })),
}));

// The live docs in the shell: the groups of the live sidebar go to the shell navbar. No
// setPages: one section link next to the brand would repeat it.
export default function App() {
  const shell = useAppShell();
  const { route, navigate } = shell;
  useEffect(() => {
    setShellNav(shell, NAV);
    return () => setShellNav(shell, null);
  }, [shell]);
  const page = pageOfPath(route.path);
  useEffect(() => {
    if (page) applyPageMeta(page.slug);
  }, [page]);
  return (
    <>
      <Region name="actions">
        <HeaderLinks />
      </Region>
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
