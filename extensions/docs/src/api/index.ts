import { download, fail, type ApiContext } from '@agentage/extension';
import { docsMarkdown, fullMarkdown, llmsTxt, pageMarkdown } from '../lib/docs/markdown.js';
import { robotsTxt, sitemapXml } from '../lib/docs/host-files.js';
import { getDoc, PAGES } from '../lib/docs/registry.js';

const MARKDOWN = 'text/markdown';
const PLAIN = 'text/plain';
const XML = 'application/xml';
const text = (body: string, contentType: string) => download(body, { contentType });

// Mounted at /api/docs; the machine-readable mirrors of the docs, public and read-only.
export function create({ route }: ApiContext) {
  const spec = (summary: string, produces: string) =>
    ({ summary, scope: 'public', produces }) as const;
  route('get', '/llms.txt', spec('llms.txt index of the docs', PLAIN), () =>
    text(llmsTxt(PAGES), `${PLAIN}; charset=utf-8`)
  );
  route('get', '/llms-full.txt', spec('The whole docs in one document', PLAIN), () =>
    text(fullMarkdown(PAGES), `${PLAIN}; charset=utf-8`)
  );
  route('get', '/docs.md', spec('The compact docs summary in markdown', MARKDOWN), () =>
    text(docsMarkdown(), `${MARKDOWN}; charset=utf-8`)
  );
  route('get', '/md/{slug}', spec('One docs page as markdown', MARKDOWN), (req) => {
    const page = req.params.slug === 'index' ? undefined : getDoc(req.params.slug);
    if (!page) throw fail('NOT_FOUND', `No page ${req.params.slug}`);
    return text(pageMarkdown(page), `${MARKDOWN}; charset=utf-8`);
  });
  route('get', '/robots.txt', spec('robots.txt of the docs host', PLAIN), () =>
    text(robotsTxt(), `${PLAIN}; charset=utf-8`)
  );
  route('get', '/sitemap.xml', spec('The sitemap of the docs pages', XML), () =>
    text(sitemapXml(PAGES), `${XML}; charset=utf-8`)
  );
}
