import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CLIENTS } from '../../lib/docs/content/client-defs.js';
import { ClientIcon } from './client-icon.js';

const markOf = (slug: string) => renderToStaticMarkup(<ClientIcon slug={slug} />);

describe('the marks of the clients', () => {
  it.each(CLIENTS.map((c) => c.slug))('%s has a mark', (slug) => {
    expect(markOf(slug)).toContain('<path');
  });

  it('no two clients share a mark, except the two of Claude and the two of GitHub Copilot', () => {
    expect(new Set(CLIENTS.map((c) => markOf(c.slug))).size).toBe(CLIENTS.length - 2);
    expect(markOf('claude-code')).toBe(markOf('claude'));
    expect(markOf('github-copilot-app')).toBe(markOf('github-copilot'));
  });
});
