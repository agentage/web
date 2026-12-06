// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { McpAuthFlow } from './auth-flow.js';
import { MemoryMapV2 } from './memory-map.js';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
afterEach(() => {
  act(() => root?.unmount());
  document.body.innerHTML = '';
});

const render = (node: React.ReactNode) => {
  const el = document.body.appendChild(document.createElement('div'));
  root = createRoot(el);
  act(() => root?.render(node));
  return el;
};

describe('the diagrams', () => {
  it('the memory map is one labelled svg with the three entrances', () => {
    const svg = render(<MemoryMapV2 />).querySelector('svg[role="img"]');
    expect(svg?.getAttribute('aria-label') ?? '').not.toBe('');
    for (const name of ['MCP server', 'REST API', 'Sync']) expect(svg?.textContent).toContain(name);
  });

  it('the auth flow is one labelled svg', () => {
    const svg = render(<McpAuthFlow />).querySelector('svg[role="img"]');
    expect(svg?.getAttribute('aria-label') ?? '').not.toBe('');
    expect(svg?.textContent).toContain('OAuth');
  });
});
