import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { docsMarkdown, llmsTxt, pageMarkdown } from './markdown.js';
import { PAGES } from './registry.js';

// The outputs of https://docs.agentage.io captured on 2026-12-06: a drift of the text shows here.
const fixture = (name: string) =>
  readFileSync(new URL(`./fixtures/live-2026-12-06/${name}`, import.meta.url), 'utf8');
const ORIGIN = 'https://docs.agentage.io';

describe('the markdown outputs equal the live ones of 2026-12-06', () => {
  it.each(PAGES.filter((p) => p.slug !== '').map((p) => p.slug))('/%s.md', (slug) => {
    const page = PAGES.find((p) => p.slug === slug);
    expect(page && pageMarkdown(page)).toBe(fixture(`${slug}.md`));
  });

  it('/docs.md', () => {
    expect(docsMarkdown(ORIGIN)).toBe(fixture('docs.md'));
  });

  it('the Connect and Docs sections of /llms.txt', () => {
    const cut = (text: string) =>
      text.slice(text.indexOf('# Agentage Memory'), text.indexOf('Per-page Markdown mirrors'));
    const rest = (text: string) => text.slice(text.indexOf('Per-page Markdown mirrors'));
    const live = fixture('llms.txt');
    expect(cut(llmsTxt(PAGES, ORIGIN))).toBe(cut(live));
    const lines = (text: string) =>
      (rest(text).split('\n## ')[0] ?? '').split('\n').filter((l) => l.startsWith('- ['));
    expect(lines(llmsTxt(PAGES, ORIGIN))).toEqual(lines(live));
  });
});
