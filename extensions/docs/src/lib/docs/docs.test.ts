import { describe, expect, it } from 'vitest';
import { clientNavItems } from './content/clients.js';
import { docMdUrl, docsMarkdown, docUrl, fullMarkdown, llmsTxt, pageMarkdown } from './markdown.js';
import { DOC_NAV } from './nav.js';
import { getDoc, PAGES } from './registry.js';

const LIVE_SLUGS = [
  '',
  'mcp-server',
  'mcps',
  'connectors',
  'connect',
  'claude-code',
  'claude',
  'vs-code',
  'cursor',
  'chatgpt',
  'grok',
  'prompt-examples',
  'rest-api',
  'mcp-tools',
  'troubleshoot',
];

describe('the page registry', () => {
  it('holds the 15 pages in the live order, each slug once', () => {
    expect(PAGES.map((p) => p.slug)).toEqual(LIVE_SLUGS);
    expect(new Set(LIVE_SLUGS).size).toBe(15);
  });

  it('every page has a title, a lede and sections with unique ids', () => {
    for (const p of PAGES) {
      expect(p.title && p.lede).toBeTruthy();
      const ids = p.sections.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('finds a page by slug', () => {
    expect(getDoc('rest-api')?.title).toBe('REST API');
    expect(getDoc('cli')).toBeUndefined();
  });
});

describe('the navigation', () => {
  it('has the groups of the live sidebar and no coming-soon group', () => {
    expect(DOC_NAV.map((g) => g.title)).toEqual(['Get started', 'Memory', 'Resources']);
    expect(DOC_NAV[0]?.items.map((i) => i.label)).toEqual([
      'Overview',
      'MCP server',
      'MCPs',
      'Connectors',
    ]);
    expect(DOC_NAV[2]?.items.map((i) => i.label)).toEqual(['Troubleshoot']);
  });

  it('lists the six clients right after "Connect a client", and every page once', () => {
    const memory = DOC_NAV[1]?.items.map((i) => i.slug) ?? [];
    expect(memory.slice(0, 7)).toEqual(['connect', ...clientNavItems.map((c) => c.slug)]);
    expect(DOC_NAV.flatMap((g) => g.items.map((i) => i.slug)).sort()).toEqual(
      [...LIVE_SLUGS].sort()
    );
  });
});

describe('the markdown outputs', () => {
  it('a page mirror starts with the title and the lede', () => {
    const page = getDoc('mcp-server');
    const md = page ? pageMarkdown(page) : '';
    expect(md.startsWith(`# MCP server\n\n${page?.lede}`)).toBe(true);
    expect(md).toContain('## Limitations');
  });

  it('keeps tables, fences and endpoint contracts', () => {
    const md = pageMarkdown(getDoc('rest-api') ?? PAGES[0]!);
    expect(md).toContain('#### `GET /memories`');
    expect(md).toContain('| Parameter | Type | Description |');
    expect(md).toContain('```bash');
  });

  it('urls follow the docs host form: the origin, /<slug>, /docs.md, /<slug>.md', () => {
    expect(docUrl('https://o', '')).toBe('https://o');
    expect(docUrl('https://o', 'connect')).toBe('https://o/connect');
    expect(docMdUrl('https://o', '')).toBe('https://o/docs.md');
    expect(docMdUrl('https://o', 'connect')).toBe('https://o/connect.md');
  });

  it('llms.txt links every page mirror and names the endpoint and the tools', () => {
    const txt = llmsTxt(PAGES, 'https://o');
    for (const p of PAGES) expect(txt).toContain(`](${docMdUrl('https://o', p.slug)})`);
    expect(txt).toContain('MCP endpoint: https://platform.agentage.io/mcp (Streamable HTTP)');
    expect(txt).toContain('memory_delete');
  });

  it('llms.txt closes with the Site section that links the generic site file', () => {
    const txt = llmsTxt(PAGES, 'https://o');
    const site = txt.indexOf('## Site');
    expect(site).toBeGreaterThan(txt.indexOf('## Key facts'));
    expect(txt.slice(site)).toContain('](https://agentage.io/llms.txt)');
  });

  it('the full document holds every page once, separated', () => {
    const full = fullMarkdown(PAGES, 'https://o');
    expect(full.split('\n---\n').length).toBe(PAGES.length + 1);
    for (const p of PAGES) expect(full).toContain(`Source: ${docUrl('https://o', p.slug)}\n`);
  });

  it('names the server of the one address agentage in every command and config', () => {
    expect(fullMarkdown(PAGES)).not.toContain('agentage-memory');
  });

  it('the compact summary has the connect guides, tools, examples and limits', () => {
    const md = docsMarkdown('https://o');
    for (const h of ['## Connect', '## MCP tools', '## Example prompts', '## REST API']) {
      expect(md).toContain(h);
    }
    expect(md).toContain('HTML version: https://o\n');
  });
});
