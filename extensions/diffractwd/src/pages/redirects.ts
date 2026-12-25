import { type PagesSite } from '@agentage/extension';

export const SITE = 'https://diffractwd.com';

// The addresses of the older sites, then the empty HTML files the last site still served.
const TARGETS: Readonly<Record<string, readonly string[]>> = {
  '/': ['/index.html'],
  '/support': ['/news', '/news.html', '/license', '/license.html', '/support.html'],
  '/documentation': [
    '/about',
    '/about.html',
    '/quick_manual',
    '/quick_manual.html',
    '/quick-manual',
    '/quick-manual.html',
    '/manual/index.html',
  ],
  '/screenshots': ['/screenshots.html', '/screenshots/index.html'],
  '/downloads': ['/downloads.html'],
};
const PAGES = ['/documentation', '/downloads', '/screenshots', '/support'];

const to = (path: string) => ({ redirect: `${SITE}${path}` });

// The kit answers 308 and keeps the query; it takes absolute targets only.
export const redirects: PagesSite = Object.fromEntries([
  ...Object.entries(TARGETS).flatMap(([target, olds]) => olds.map((old) => [old, to(target)])),
  ...PAGES.map((page) => [`${page}/`, to(page)]),
]);
