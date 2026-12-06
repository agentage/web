import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { pageMeta } from './page-meta.js';
import { PAGES } from './registry.js';

// The head values of the live docs site, captured on 2026-12-06 and stored as data
// in page-meta.json: a mismatch of the data shows here.
const raw = JSON.parse(readFileSync(new URL('./page-meta.json', import.meta.url), 'utf8')) as {
  captured: string;
  pages: Record<string, { title: string; description: string }>;
};

describe('the page meta of the docs pages', () => {
  it('covers exactly the pages of the registry, captured on 2026-12-06', () => {
    expect(Object.keys(raw.pages).sort()).toEqual(PAGES.map((p) => p.slug).sort());
    expect(raw.captured).toBe('2026-12-06');
    for (const p of PAGES) {
      expect(raw.pages[p.slug]?.title).toBe(
        p.slug === '' ? 'Docs - Agentage Memory' : `${p.title} - docs - Agentage Memory`
      );
      expect(raw.pages[p.slug]?.description).not.toBe('');
    }
  });

  it('returns the captured title and description and the canonical in the platform form', () => {
    expect(pageMeta('mcp-server')).toEqual({
      title: 'MCP server - docs - Agentage Memory',
      description: raw.pages['mcp-server']?.description,
      canonical: 'https://docs.agentage.io/docs/mcp-server',
    });
    expect(pageMeta('')).toEqual({
      title: 'Docs - Agentage Memory',
      description: raw.pages['']?.description,
      canonical: 'https://docs.agentage.io/docs',
    });
    expect(pageMeta('claude').description).toBe(
      'Add Agentage Memory as a custom connector in Claude Desktop or claude.ai.'
    );
  });
});
