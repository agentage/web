import { Region, useAppShell } from '@agentage/extension/app';
import { useEffect, useMemo, useRef } from 'react';
import {
  CATEGORIES,
  HeaderLinks,
  PATTERNS_SLUG,
  Routed,
  RouteContext,
  ToastProvider,
} from '@agentage/components/catalog';
import { navFor, TABS } from './nav-groups.js';
import { pageOfHref, shellRoute } from './route-adapter.js';

// The catalog pages of dev/ under the shell: the shell draws the top bar and the left navbar.
export default function App() {
  const shell = useAppShell();
  const { id, route, navigate, setPages } = shell;
  const shellRef = useRef(shell);

  useEffect(() => {
    shellRef.current = shell;
  });
  useEffect(() => setPages(TABS), [setPages]);
  useEffect(() => () => shellRef.current.setNav(null), []);

  const query = route.query['q'] ?? '';
  const groups = useMemo(() => navFor(route.path, CATEGORIES, query), [route.path, query]);
  useEffect(() => shellRef.current.setNav(groups), [groups]);

  // The catalog names the tab: the shell holds one static title for every page.
  useEffect(() => {
    document.title = 'Agentage Components';
  }, [route.path]);

  // Library links carry a plain href; /{id}/... stays in the shell without a page load.
  useEffect(() => {
    const onClick = (e: MouseEvent): void => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      const anchor = (e.target as HTMLElement | null)?.closest?.('a');
      const page = pageOfHref(id, anchor?.getAttribute('href') ?? '');
      if (page === undefined || anchor?.target === '_blank') return;
      e.preventDefault();
      navigate(page);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [id, navigate]);

  // Theming moved under Getting started; the Patterns section opens on its first pattern.
  useEffect(() => {
    const page = route.path.replace(/^\/+|\/+$/g, '');
    if (page === 'theming') navigate('install/theming');
    const first = navFor(PATTERNS_SLUG, CATEGORIES)[0]?.items[0]?.path;
    if (page === PATTERNS_SLUG && first) navigate(first);
  }, [route.path, navigate]);

  const value = useMemo(() => shellRoute(id, route.path, navigate), [id, route.path, navigate]);
  return (
    <RouteContext.Provider value={value}>
      <ToastProvider>
        <Region name="actions">
          <HeaderLinks />
        </Region>
        <Routed />
      </ToastProvider>
    </RouteContext.Provider>
  );
}
