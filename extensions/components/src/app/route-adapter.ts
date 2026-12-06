import { redirectedPath, type RouteValue } from '@agentage/components/catalog';

const bare = (page: string): string => (page.split(/[?#]/)[0] ?? '').replace(/^\/+|\/+$/g, '');

// A shell page is the catalog path without its `/components` prefix, so /components/forms/input is a real shell URL.
const OWN = new Set(['install', 'theming', 'components']);

// Theming is a catalog page at /theming but lives under install in the shell, to share the Getting started tab.
const THEMING = 'install/theming';

/** The catalog path ('/components/forms') of a shell page ('forms'); the empty page is the home. */
export const catalogPath = (page: string): string => {
  const path = bare(page);
  if (path === THEMING) return '/theming';
  return path === '' ? '/' : OWN.has(path) ? `/${path}` : `/components/${path}`;
};

/** The shell page of a catalog path; the inverse of catalogPath. */
export const shellPage = (path: string): string => {
  const page = bare(path).replace(/^components\//, '');
  return page === 'theming' ? THEMING : page;
};

/** The shell page behind a plain `/{id}/...` href of a library link, or undefined for any other href. */
export const pageOfHref = (id: string, href: string): string | undefined =>
  href.startsWith(`/${id}/`) ? bare(href.slice(id.length + 1)) : undefined;

/** The router value the shared catalog pages read, over the route and navigate of the shell. */
export const shellRoute = (
  id: string,
  routePath: string,
  navigate: (page: string) => void
): RouteValue => {
  const pageOf = (to: string): string => shellPage(redirectedPath(to));
  return {
    path: redirectedPath(catalogPath(routePath)),
    navigate: (to) => {
      navigate(pageOf(to));
    },
    hrefOf: (to) => `/${id}/${pageOf(to)}`,
    inShell: true,
  };
};
