import { download, fail, type ApiContext } from '@agentage/extension';
import { FAVICON_BASE64 } from '../lib/docs/assets/favicon.js';
import { mirrorOf } from '../lib/docs/doc-urls.js';
import { llmsTxt } from '../lib/docs/llms-txt.js';
import { docsMarkdown, fullMarkdown } from '../lib/docs/markdown.js';
import { pageMarkdown } from '../lib/docs/page-markdown.js';
import { robotsTxt, sitemapXml } from '../lib/docs/host-files.js';
import { PAGES } from '../lib/docs/registry.js';

const MARKDOWN = 'text/markdown';
const PLAIN = 'text/plain';
const XML = 'application/xml';
const ICON = 'image/x-icon';
const text = (body: string, contentType: string) => download(body, { contentType });

// The favicon of the old docs site; the bytes ship with the code (no file read at runtime).
const favicon = () => download(Buffer.from(FAVICON_BASE64, 'base64'), { contentType: ICON });

// Mounted at /api/docs; the machine-readable mirrors of the docs, public and read-only.
// The root routes carry the old addresses of the docs host: as the primary extension of the
// host it owns the root, and the host forwards file paths at / here with the path kept.
export function create({ route, rootRoute }: ApiContext) {
  const spec = (summary: string, produces: string) =>
    ({ summary, scope: 'public', produces }) as const;
  const root = (summary: string, produces: string) => ({ summary, produces }) as const;

  const llms = () => text(llmsTxt(PAGES), `${PLAIN}; charset=utf-8`);
  const llmsFull = () => text(fullMarkdown(PAGES), `${PLAIN}; charset=utf-8`);
  const docsMd = () => text(docsMarkdown(), `${MARKDOWN}; charset=utf-8`);
  const onePage = (slug: string) => {
    const page = PAGES.find((p) => mirrorOf(p.slug) === slug);
    if (!page) throw fail('NOT_FOUND', `No page ${slug}`);
    return text(pageMarkdown(page), `${MARKDOWN}; charset=utf-8`);
  };
  const robots = () => text(robotsTxt(), `${PLAIN}; charset=utf-8`);
  const sitemap = () => text(sitemapXml(PAGES), `${XML}; charset=utf-8`);

  route('get', '/llms.txt', spec('llms.txt index of the docs', PLAIN), llms);
  route('get', '/llms-full.txt', spec('The whole docs in one document', PLAIN), llmsFull);
  route('get', '/docs.md', spec('The compact docs summary in markdown', MARKDOWN), docsMd);
  route('get', '/md/{slug}', spec('One docs page as markdown', MARKDOWN), (req) =>
    onePage(req.params.slug)
  );
  route('get', '/robots.txt', spec('robots.txt of the docs host', PLAIN), robots);
  route('get', '/sitemap.xml', spec('The sitemap of the docs pages', XML), sitemap);

  rootRoute('/llms.txt', root('llms.txt index of the docs', PLAIN), llms);
  rootRoute('/llms-full.txt', root('The whole docs in one document', PLAIN), llmsFull);
  rootRoute('/docs.md', root('The compact docs summary in markdown', MARKDOWN), docsMd);
  rootRoute('/robots.txt', root('robots.txt of the docs host', PLAIN), robots);
  rootRoute('/sitemap.xml', root('The sitemap of the docs pages', XML), sitemap);
  rootRoute('/favicon.ico', root('The favicon of the docs host', ICON), favicon);
  for (const p of PAGES) {
    const slug = mirrorOf(p.slug);
    const md = root(`The ${p.title} page as markdown`, MARKDOWN);
    rootRoute(`/${slug}.md`, md, () => onePage(slug));
    rootRoute(`/docs/${slug}.md`, md, () => onePage(slug));
  }
}
