import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { robotsTxt, sitemapXml } from './host-files.js';
import { docsMarkdown, llmsTxt, pageMarkdown } from './markdown.js';
import { PAGES } from './registry.js';

// The outputs of https://docs.agentage.io captured on 2026-12-06: a drift of the text shows here.
// The canonical addresses of the docs are the old host form again (the origin and /<slug>), so
// no fixture line was rewritten for the link form; the steps below keep only the differences
// that remain by design, and each one fails the test on any other change.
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

  it('/docs.md: the live text, byte for byte', () => {
    expect(docsMarkdown(ORIGIN)).toBe(fixture('docs.md'));
  });

  it('/llms.txt: the live text without the Pages and Blog sections of the root extension', () => {
    let expected = fixture('llms.txt');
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

  it('/sitemap.xml: the 13 docs addresses of the live file, no lastmod', () => {
    const live = fixture('sitemap.xml');
    // The docs entries of the live file: the overview and the 12 pages, in registry order.
    const entries = live.split('<url>\n').slice(2, 15);
    expect(entries).toHaveLength(13);
    const header = live.slice(0, live.indexOf('<url>'));
    let expected = header + '<url>\n' + entries.join('<url>\n') + '</urlset>\n';
    // No lastmod: the live file stamps it per request; a static mirror must not carry it.
    expected = replace(expected, '<lastmod>2026-12-06T14:32:48.558Z</lastmod>\n', '', 13);
    expect(sitemapXml(PAGES)).toBe(expected);
  });
});
