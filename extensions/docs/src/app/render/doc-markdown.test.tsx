import { describe, expect, it } from 'vitest';
import { docPathOf } from './doc-markdown.js';

describe('docPathOf: a link to a docs page in either form', () => {
  it('reads the id form /docs and /docs/<slug>', () => {
    expect(docPathOf('/docs')).toBe('');
    expect(docPathOf('/docs/connect')).toBe('connect');
    expect(docPathOf('/docs/rest-api/')).toBe('rest-api');
  });

  it('reads the primary form /<slug> for the page slugs of the registry', () => {
    expect(docPathOf('/connect')).toBe('connect');
    expect(docPathOf('/troubleshoot/')).toBe('troubleshoot');
    expect(docPathOf('/mcp-tools')).toBe('mcp-tools');
  });

  it('leaves the files of the host and any other href alone', () => {
    expect(docPathOf('/llms.txt')).toBe(null);
    expect(docPathOf('/robots.txt')).toBe(null);
    expect(docPathOf('/favicon.ico')).toBe(null);
    expect(docPathOf('/sitemap.xml')).toBe(null);
    expect(docPathOf('/docs.md')).toBe(null);
    expect(docPathOf('/not-a-page')).toBe(null);
    expect(docPathOf('https://agentage.io')).toBe(null);
    expect(docPathOf('')).toBe(null);
  });
});
