import { describe, expect, it } from 'vitest';
import { pageMeta } from './page-meta.js';

describe('the page meta of the docs pages', () => {
  it('gives the title, the lede and the canonical in the host form', () => {
    expect(pageMeta('claude')).toEqual({
      title: 'Claude (Desktop & claude.ai) - docs - Agentage Memory',
      description: 'Add Agentage Memory as a custom connector in Claude Desktop or claude.ai.',
      canonical: 'https://docs.agentage.io/claude',
    });
    expect(pageMeta('').title).toBe('Docs - Agentage Memory');
    expect(pageMeta('').canonical).toBe('https://docs.agentage.io');
  });

  it('refuses a page that does not exist', () => {
    expect(() => pageMeta('nope')).toThrow('no docs page /nope');
  });
});
