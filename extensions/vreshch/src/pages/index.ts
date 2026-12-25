import { siteFromDir, type PagesContext, type PagesSite } from '@agentage/extension';

const MOVED = {
  '/index.html': '/',
  '/cv': '/interests',
  '/cv.html': '/interests',
  '/chemistry-js': '/projects',
  '/chemistry-js.html': '/projects',
  '/interests.html': '/interests',
  '/projects.html': '/projects',
  '/contacts.html': '/contacts',
  '/support.html': '/support',
};

const isPage = (path: string): boolean => path !== '/' && path !== '/404' && !path.includes('.');

// Behind its own domain the deployment origin is still the app host, so targets use the setting.
const redirects = (site: PagesSite, publicOrigin: string): PagesSite => {
  const { origin } = new URL(publicOrigin);
  const slashed = Object.keys(site)
    .filter(isPage)
    .map((path) => [`${path}/`, path]);
  return Object.fromEntries(
    [...Object.entries(MOVED), ...slashed].map(([from, to]) => [from, { redirect: origin + to }])
  );
};

// The static export of site/ (npm run build) and the old addresses.
export const create = (ctx: PagesContext): PagesSite => {
  const site = siteFromDir('dist/pages/site', {
    origin: ctx.extension.origin,
    types: { '/rss.xml': 'application/rss+xml' },
  });
  return { ...site, ...redirects(site, String(ctx.settings['publicOrigin'])) };
};
