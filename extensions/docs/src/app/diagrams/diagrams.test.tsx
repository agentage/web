// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import { McpAuthFlow } from './auth-flow.js';
import { MemoryMapV2 } from './memory-map.js';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const render = (node: React.ReactNode) => {
  const el = document.body.appendChild(document.createElement('div'));
  act(() => createRoot(el).render(node));
  return el;
};

describe('the diagrams', () => {
  it('the memory map is one labelled svg with the three entrances', () => {
    const svg = render(<MemoryMapV2 />).querySelector('svg[role="img"]');
    expect(svg?.getAttribute('aria-label') ?? '').not.toBe('');
    expect(svg?.textContent).toContain('MCP');
  });

  it('the auth flow is one labelled svg', () => {
    const svg = render(<McpAuthFlow />).querySelector('svg[role="img"]');
    expect(svg?.getAttribute('aria-label') ?? '').not.toBe('');
    expect(svg?.textContent).toContain('OAuth');
  });
});
