import { describe, expect, it } from 'vitest';
import { pageMeta } from './page-meta.js';
import { headOf, sourceOfSlug } from './reference/sources.js';
import { getDoc } from './registry.js';

const metaOf = (slug: string) => pageMeta(getDoc(slug)!);

describe('the page meta of the docs pages', () => {
  it('gives the title, the lede and the canonical in the host form', () => {
    expect(metaOf('claude')).toEqual({
      title: 'Claude (Desktop & claude.ai) - docs - Agentage Memory',
      description: 'Add Agentage Memory as a custom connector in Claude Desktop or claude.ai.',
      canonical: 'https://docs.agentage.io/claude',
    });
    expect(metaOf('').title).toBe('Docs - Agentage Memory');
    expect(metaOf('').canonical).toBe('https://docs.agentage.io');
  });

  it('names a page of the reference after its extension', () => {
    expect(pageMeta(headOf(sourceOfSlug('reference/platform')!))).toEqual({
      title: 'Account API - docs - Agentage Memory',
      description: 'Machines, installations and preferences of an account.',
      canonical: 'https://docs.agentage.io/reference/platform',
    });
  });
});
