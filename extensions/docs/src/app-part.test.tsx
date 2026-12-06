// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import { TestHost, createTestRecord } from '@agentage/extension/app/test-host';
import App from './app/index.js';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('the docs app', () => {
  it('mounts in the test host and says the pages come later', async () => {
    const el = document.body.appendChild(document.createElement('div'));
    await act(async () =>
      createRoot(el).render(
        <TestHost
          id="docs"
          record={createTestRecord()}
          route={{ path: '', query: {} }}
          reply={() => ({})}
        >
          <App />
        </TestHost>
      )
    );
    expect(el.textContent).toContain('The docs pages arrive');
  });
});
