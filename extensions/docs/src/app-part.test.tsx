// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestRecord, TestHost } from '@agentage/extension/app/test-host';
import App from './app/index.js';
import { REST_API_BASE_URL } from './lib/docs/constants.js';
import { PAGES } from './lib/docs/registry.js';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
afterEach(() => {
  act(() => root?.unmount());
  document.body.innerHTML = '';
});

const mount = async (path: string) => {
  const record = createTestRecord();
  const el = document.body.appendChild(document.createElement('div'));
  root = createRoot(el);
  await act(async () =>
    root?.render(
      <TestHost id="docs" record={record} route={{ path, query: {} }} reply={() => ({})}>
        <App />
      </TestHost>
    )
  );
  return { record, el };
};

describe('the docs app', () => {
  it('opens the overview at the empty path', async () => {
    const { el, record } = await mount('');
    expect(record.pageLinks ?? []).toEqual([]);
    expect(el.querySelector('h1')?.textContent).toBe('Agentage Memory');
    expect(el.querySelector('section#why h2')?.textContent).toBe('Why it is different');
    expect(el.querySelectorAll('svg[role="img"]').length).toBe(1);
    const map = el.querySelector('svg[role="img"]');
    expect(map?.getAttribute('aria-label') ?? '').not.toBe('');
    for (const door of ['MCP server', 'REST API', 'Sync']) {
      expect(map?.textContent).toContain(door);
    }
    expect(map?.textContent).toContain(REST_API_BASE_URL.replace('https://', ''));
    const headings = [...el.querySelectorAll('section h2')].map((h) => h.textContent);
    expect(headings).toEqual(['What it is', 'Why it is different', 'How it fits together']);
  });

  it('sets the title, the description and the canonical of the open page, replaced on navigation', async () => {
    await mount('');
    expect(document.title).toBe('Docs - Agentage Memory');
    expect(document.head.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
      'One memory. Every AI. Owned by you. A shared markdown memory that all of your AI tools read and write through a single MCP endpoint.'
    );
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://docs.agentage.io'
    );
    act(() => root?.unmount());
    await mount('mcp-server');
    expect(document.title).toBe('MCP server - docs - Agentage Memory');
    expect(document.head.querySelectorAll('meta[name="description"]').length).toBe(1);
    expect(document.head.querySelectorAll('link[rel="canonical"]').length).toBe(1);
    expect(
      document.head.querySelector('meta[name="description"]')?.getAttribute('content')
    ).toContain('One cloud endpoint');
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://docs.agentage.io/mcp-server'
    );
  });

  it.each(PAGES.map((p) => [p.slug, p.title]))('/docs/%s shows "%s"', async (slug, title) => {
    const { el } = await mount(slug);
    expect(el.querySelector('h1')?.textContent).toBe(title);
    for (const s of PAGES.find((p) => p.slug === slug)?.sections ?? []) {
      expect(el.querySelector(`section#${s.id} h2`)?.textContent).toBe(s.title);
    }
  });

  it('a path with slashes maps to its page; an unknown one says so', async () => {
    const { el } = await mount('/rest-api/');
    expect(el.querySelector('h1')?.textContent).toBe('REST API');
    act(() => root?.unmount());
    const other = await mount('nope');
    expect(other.el.textContent).toContain('No such page');
  });

  it('renders a rich page: tool rows, tabs, code, callout, diagram and breadcrumb', async () => {
    const { el } = await mount('mcp-server');
    expect(el.querySelectorAll('svg[role="img"]').length).toBe(1);
    const flow = el.querySelector('svg[role="img"]');
    expect(flow?.getAttribute('aria-label') ?? '').not.toBe('');
    expect(flow?.textContent).toContain('OAuth');
    expect(el.textContent).toContain('memory_search');
    expect(el.textContent).toContain('Auth: OAuth 2.1, or a personal token');
    expect(el.querySelector('nav[aria-label="Breadcrumb"]')?.textContent).toContain('Docs');
    act(() => root?.unmount());
    const client = await mount('claude-code');
    expect(client.el.querySelector('[role="tab"]')?.textContent).toBe('Command');
    expect(client.el.textContent).toContain('claude mcp add --transport http agentage https://');
  });

  it('an internal link navigates inside the shell; an external one opens a new tab', async () => {
    const { el, record } = await mount('');
    const internal = el.querySelector<HTMLAnchorElement>('a[href="/docs/mcp-server"]');
    await act(async () => internal?.click());
    expect(record.pages).toEqual(['mcp-server']);
    act(() => root?.unmount());
    const page = await mount('claude-code');
    const external = page.el.querySelector<HTMLAnchorElement>('a[href^="https://"]');
    expect(external?.target).toBe('_blank');
    expect(external?.rel).toContain('noopener');
  });

  it('keeps the vscode: and cursor: schemes of the one-click links', async () => {
    const vs = await mount('vs-code');
    expect(vs.el.querySelector('a[href^="vscode:mcp/install"]')?.textContent).toBe(
      'Install in VS Code'
    );
    act(() => root?.unmount());
    const cursor = await mount('cursor');
    expect(cursor.el.querySelector('a[href^="cursor://"]')?.textContent).toBe('Add to Cursor');
  });

  it('shows the previous and next page at the end', async () => {
    const { el, record } = await mount('connect');
    const next = [...el.querySelectorAll('button')].find((b) => b.textContent === 'Claude Code');
    await act(async () => next?.click());
    expect(record.pages).toEqual(['claude-code']);
  });

  it('every route gives the shell the GitHub link as a pinned action', async () => {
    const { record } = await mount('troubleshoot');
    expect(record.actions?.map((a) => [a.label, a.href, a.pinned])).toEqual([
      ['GitHub', 'https://github.com/agentage', true],
    ]);
  });

  it('the MCP server page draws a row for each of the six tools', async () => {
    const { el } = await mount('mcp-server');
    for (const tool of ['search', 'read', 'write', 'edit', 'list', 'delete']) {
      expect(el.textContent).toContain(`memory_${tool}`);
    }
  });

  it('an open REST row shows the parameters and the answer, with code and no backticks', async () => {
    const { el } = await mount('rest-api');
    const row = [...el.querySelectorAll('button')].find((b) => b.textContent?.startsWith('PATCH'));
    await act(async () => row?.click());
    const open = row?.closest('[data-slot="collapsible"]') ?? row?.parentElement;
    expect(open?.textContent).toContain('replace | append | str_replace, body');
    expect(open?.textContent).toContain('409 PENDING');
    expect(open?.querySelector('p code')?.textContent).toBe('memory_edit');
    expect(open?.textContent).not.toContain('`');
  });

  it('the REST page sends the reader to the Tokens tab of the MCPs app', async () => {
    const { el } = await mount('rest-api');
    const auth = [...el.querySelectorAll('a')].find((a) => a.textContent === 'Tokens tab');
    expect(auth?.getAttribute('href')).toBe('https://platform.agentage.io/mcps?tab=tokens');
  });

  it('the connect page shows the exact live endpoint', async () => {
    const { el } = await mount('connect');
    expect(el.textContent).toContain('https://platform.agentage.io/mcp');
  });
});
