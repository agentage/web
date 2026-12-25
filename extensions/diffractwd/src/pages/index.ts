import { siteFromDir, type PagesContext, type PagesSite } from '@agentage/extension';
import { redirects } from './redirects.js';

// Files whose type the kit cannot read from the path.
const types = {
  '/apple-icon': 'image/png',
  '/downloads/diffractwd_bin.zip': 'application/zip',
  '/downloads/diffractwd_src.zip': 'application/zip',
};

// The static export of site/ (npm run build); every absolute address in it is https://diffractwd.com.
export const create = (ctx: PagesContext): PagesSite => ({
  ...siteFromDir('dist/pages/site', { origin: ctx.extension.origin, types }),
  ...redirects,
});
