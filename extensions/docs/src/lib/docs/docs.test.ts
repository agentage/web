import { describe, expect, it } from 'vitest';
import { pageMarkdown } from './page-markdown.js';
import { DOC_NAV, groupOf, parentOf } from './nav.js';
import { getDoc, PAGES } from './registry.js';

const LIVE_SLUGS = [
  '',
  'claude',
  'claude-code',
  'chatgpt',
  'cursor',
  'vs-code',
  'github-copilot',
  'github-copilot-app',
  'grok',
  'connect',
  'mcps',
  'connectors',
  'prompt-examples',
  'troubleshoot',
  'mcp-tools',
  'rest-api',
  'mcp-server',
];

describe('the page registry', () => {
  it('holds the 17 pages in the order of the menu, each slug once', () => {
    expect(PAGES.map((p) => p.slug)).toEqual(LIVE_SLUGS);
    expect(new Set(LIVE_SLUGS).size).toBe(17);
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
  const labels = DOC_NAV.map((g) => [g.title, ...g.items.map((i) => i.label)]);

  it('has the connect path second and the developer pages last', () => {
    expect(labels).toEqual([
      ['Get started', 'Overview'],
      [
        'Connect to platform',
        ...[
          'Claude',
          'Claude Code',
          'ChatGPT',
          'Grok Build (Cursor)',
          'VS Code',
          'GitHub Copilot',
          'GitHub Copilot app',
          'Grok',
          'Other clients',
        ],
      ],
      ['Use your memory', 'Prompt examples'],
      ['Help', 'Troubleshoot'],
      ['API', 'MCP tools', 'REST API'],
    ]);
  });

  it('names the page for any other client as its title does', () => {
    expect(getDoc('connect')?.title).toBe('Other clients');
  });

  it('gives a page with no row the group and the page above it', () => {
    expect([groupOf('mcps'), parentOf('mcps')?.label]).toEqual([
      'Connect to platform',
      'Other clients',
    ]);
    expect([groupOf('mcp-server'), parentOf('mcp-server')?.slug]).toEqual(['API', 'mcp-tools']);
    expect(parentOf('claude')).toBeUndefined();
  });
});

describe('the markdown outputs', () => {
  it('a page mirror starts with the title and the lede', () => {
    const page = getDoc('mcp-server');
    const md = page ? pageMarkdown(page) : '';
    expect(md.startsWith(`# MCP server\n\n${page?.lede}`)).toBe(true);
    expect(md).toContain('## How the sign-in works');
  });

  it('keeps tables, fences and endpoint contracts', () => {
    const md = pageMarkdown(getDoc('rest-api') ?? PAGES[0]!);
    expect(md).toContain('#### `GET /memories`');
    expect(md).toContain('| Parameter | Type | Description |');
    expect(md).toContain('```bash');
  });
});
