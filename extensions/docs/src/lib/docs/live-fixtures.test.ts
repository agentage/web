import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { robotsTxt, sitemapXml } from './host-files.js';
import { docsMarkdown, llmsTxt, pageMarkdown } from './markdown.js';
import { PAGES } from './registry.js';

// The outputs of https://docs.agentage.io captured on 2026-12-06: a drift of the text shows here.
const fixture = (name: string) =>
  readFileSync(new URL(`./fixtures/live-2026-12-06/${name}`, import.meta.url), 'utf8');
const ORIGIN = 'https://docs.agentage.io';

// Replaces exactly `count` occurrences and fails on any other count, so every deliberate
// difference against the live capture stays explicit and anything else fails the test.
const replace = (text: string, from: string, to: string, count: number): string => {
  const parts = text.split(from);
  expect(parts.length - 1).toBe(count);
  return parts.join(to);
};

describe('the markdown outputs equal the live ones of 2026-12-06', () => {
  it.each(PAGES.filter((p) => p.slug !== '').map((p) => p.slug))('/%s.md', (slug) => {
    const page = PAGES.find((p) => p.slug === slug);
    expect(page && pageMarkdown(page)).toBe(fixture(`${slug}.md`));
  });

  it('/docs.md: the live text with its 2 page links in the platform form', () => {
    let expected = fixture('docs.md');
    // D1: the 2 bare HTML page links of the summary use /docs/<slug> and /docs.
    expected = replace(
      expected,
      'Full reference: https://docs.agentage.io/rest-api',
      'Full reference: https://docs.agentage.io/docs/rest-api',
      1
    );
    expected = replace(
      expected,
      'HTML version: https://docs.agentage.io\n',
      'HTML version: https://docs.agentage.io/docs\n',
      1
    );
    expect(docsMarkdown(ORIGIN)).toBe(expected);
  });

  it('/llms.txt: every section, with the deliberate differences explicit', () => {
    let expected = fixture('llms.txt');
    // D1: the 2 links to the overview use /docs; the mirror links stay as live.
    expected = replace(
      expected,
      '](https://docs.agentage.io)',
      '](https://docs.agentage.io/docs)',
      2
    );
    // D1 follow-up: the mirror header says the platform serves every docs URL with
    // .md appended (both /<slug>.md and /docs/<slug>.md); the live line says only the old form.
    expected = replace(
      expected,
      'Per-page Markdown mirrors (append .md to any docs URL):',
      'Per-page Markdown mirrors (every docs URL is also served with .md appended):',
      1
    );
    // The live sections ## Pages and ## Blog list the site and the blog of the root
    // extension; the docs output leaves them out (D2) and closes with a link to the
    // generic site file instead.
    const pages = expected.indexOf('## Pages');
    const facts = expected.indexOf('## Key facts');
    expect(pages).toBeGreaterThan(0);
    expect(facts).toBeGreaterThan(pages);
    expected = expected.slice(0, pages) + expected.slice(facts);
    expected +=
      '\n## Site\n- [llms.txt](https://agentage.io/llms.txt): the generic file of the whole project - site pages, blog posts, and the docs.\n';
    expect(llmsTxt(PAGES, ORIGIN)).toBe(expected);
  });
});

describe('the host files equal the live ones of 2026-12-06', () => {
  it('/robots.txt: the live text, byte for byte', () => {
    expect(robotsTxt()).toBe(fixture('robots.txt'));
  });

  it('/sitemap.xml: the 13 docs addresses in the platform form, no lastmod', () => {
    const live = fixture('sitemap.xml');
    // The docs entries of the live file: the overview and the 12 pages, in registry order.
    const entries = live.split('<url>\n').slice(2, 15);
    expect(entries).toHaveLength(13);
    const header = live.slice(0, live.indexOf('<url>'));
    let expected = header + '<url>\n' + entries.join('<url>\n') + '</urlset>\n';
    // The overview and the page addresses take the platform form /docs and /docs/<slug>.
    expected = replace(
      expected,
      '<loc>https://docs.agentage.io</loc>',
      '<loc>https://docs.agentage.io/docs</loc>',
      1
    );
    for (const p of PAGES.filter((page) => page.slug !== '')) {
      expected = replace(
        expected,
        `<loc>https://docs.agentage.io/${p.slug}</loc>`,
        `<loc>https://docs.agentage.io/docs/${p.slug}</loc>`,
        1
      );
    }
    // No lastmod: the live file stamps it per request; a static mirror must not carry it.
    expected = replace(expected, '<lastmod>2026-12-06T14:32:48.558Z</lastmod>\n', '', 13);
    expect(sitemapXml(PAGES)).toBe(expected);
  });
});
