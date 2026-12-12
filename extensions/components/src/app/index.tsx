import { useAppShell } from '@agentage/extension/app';
import { useEffect, useMemo, useRef } from 'react';
import {
  CATEGORIES,
  PATTERNS_SLUG,
  Routed,
  RouteContext,
  ToastProvider,
} from '@agentage/components/catalog';
import { HEADER_ACTIONS } from './header-actions.js';
import { firstPattern, TABS } from './nav-groups.js';
import { pageOfHref, shellRoute } from './route-adapter.js';

// The catalog pages of dev/ under the shell: the shell draws the top bar and the left navbar.
export default function App() {
  const shell = useAppShell();
  const { id, route, navigate, setPages, setActions } = shell;
  const shellRef = useRef(shell);

  useEffect(() => {
    shellRef.current = shell;
  });
  useEffect(() => setPages(TABS), [setPages]);
  useEffect(() => setActions(HEADER_ACTIONS), [setActions]);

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
    const first = firstPattern(CATEGORIES);
    if (page === PATTERNS_SLUG && first) navigate(first);
  }, [route.path, navigate]);

  const value = useMemo(() => shellRoute(id, route.path, navigate), [id, route.path, navigate]);
  return (
    <RouteContext.Provider value={value}>
      <ToastProvider>
        {/* The library sections carry scroll-mt-4, which outranks the shell's outline offset: keep headings below the top bar. */}
        <div className="contents [&_[id]]:scroll-mt-[calc(var(--head-h)+24px)]">
          <Routed />
        </div>
      </ToastProvider>
    </RouteContext.Provider>
  );
}
