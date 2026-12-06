import { DOCS_ORIGIN } from './constants.js';
import { docUrl } from './markdown.js';
import endpoints from './endpoints.json' with { type: 'json' };
import type { DocPage } from './types.js';

/** robots.txt of the docs host: the live text of https://docs.agentage.io/robots.txt,
 * captured on 2026-12-06, byte for byte. It names the site sitemap, as live does. */
export const robotsTxt = (): string => `User-Agent: *
Allow: /
Disallow: /api/
Disallow: /dashboard/

User-Agent: GPTBot
Allow: /
Disallow: /api/
Disallow: /dashboard/

User-Agent: OAI-SearchBot
Allow: /
Disallow: /api/
Disallow: /dashboard/

User-Agent: ChatGPT-User
Allow: /
Disallow: /api/
Disallow: /dashboard/

User-Agent: ClaudeBot
Allow: /
Disallow: /api/
Disallow: /dashboard/

User-Agent: anthropic-ai
Allow: /
Disallow: /api/
Disallow: /dashboard/

User-Agent: Claude-User
Allow: /
Disallow: /api/
Disallow: /dashboard/

User-Agent: PerplexityBot
Allow: /
Disallow: /api/
Disallow: /dashboard/

User-Agent: Perplexity-User
Allow: /
Disallow: /api/
Disallow: /dashboard/

User-Agent: Google-Extended
Allow: /
Disallow: /api/
Disallow: /dashboard/

User-Agent: Applebot-Extended
Allow: /
Disallow: /api/
Disallow: /dashboard/

User-Agent: CCBot
Allow: /
Disallow: /api/
Disallow: /dashboard/

Sitemap: ${endpoints.sitemap}
`;

/** The docs sitemap: the 13 docs pages in the platform form. The site pages and the blog
 * entries of the live file belong to the root extension. No lastmod: the live file stamps
 * it per request, and a static mirror must not carry a false last-modified. */
export const sitemapXml = (pages: DocPage[]): string => {
  const urls = pages
    .map((p) =>
      [
        '<url>',
        `<loc>${docUrl(DOCS_ORIGIN, p.slug)}</loc>`,
        '<changefreq>weekly</changefreq>',
        `<priority>${p.slug === '' ? '0.8' : '0.7'}</priority>`,
        '</url>',
      ].join('\n')
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
};
