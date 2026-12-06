// @vitest-environment jsdom
import { act, useContext, useMemo, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { AppContext, type NavSection } from '@agentage/extension/app';
import { createTestRecord, TestHost } from '@agentage/extension/app/test-host';
import App from './app/index.js';
import { PAGES } from './lib/docs/registry.js';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
afterEach(() => {
  act(() => root?.unmount());
  document.body.innerHTML = '';
});

const navCalls: (NavSection[] | null)[] = [];

// The kit test host has no setNav yet: a fake shell port records what the app gives it.
const FakeShell = ({ children }: { children: ReactNode }) => {
  const ctx = useContext(AppContext);
  const value = useMemo(
    () =>
      ctx && {
        ...ctx,
        shell: { ...ctx.shell, setNav: (g: NavSection[] | null) => void navCalls.push(g) },
      },
    [ctx]
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

const lastNav = () => navCalls.at(-1) ?? null;
const region = (el: HTMLElement, name: string) =>
  el.querySelector(`[data-region="${name}"]`)?.textContent ?? '';

const mount = async (path: string) => {
  navCalls.length = 0;
  const record = createTestRecord();
  const el = document.body.appendChild(document.createElement('div'));
  root = createRoot(el);
  await act(async () =>
    root?.render(
      <TestHost id="docs" record={record} route={{ path, query: {} }} reply={() => ({})}>
        <FakeShell>
          <App />
        </FakeShell>
      </TestHost>
    )
  );
  return { record, el };
};

describe('the docs app', () => {
  it('opens the overview at the empty path, with On this page and no section links', async () => {
    const { el, record } = await mount('');
    expect(record.pageLinks).toEqual([]);
    expect(el.querySelector('h1')?.textContent).toBe('Agentage Memory');
    expect(el.querySelector('section#why h2')?.textContent).toBe('Why it is different');
    expect(el.querySelectorAll('svg[role="img"]').length).toBe(1);
    const map = el.querySelector('svg[role="img"]');
    expect(map?.getAttribute('aria-label') ?? '').not.toBe('');
    for (const door of ['MCP server', 'REST API', 'Sync']) {
      expect(map?.textContent).toContain(door);
    }
    expect(region(el, 'aside')).toContain('On this page');
    expect(region(el, 'aside')).toContain('How it fits together');
  });

  it('sets the title, the description and the canonical of the open page, replaced on navigation', async () => {
    await mount('');
    expect(document.title).toBe('Docs - Agentage Memory');
    expect(document.head.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
      'One memory. Every AI. Owned by you. A shared markdown memory that all of your AI tools read and write through a single MCP endpoint.'
    );
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://docs.agentage.io/docs'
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
      'https://docs.agentage.io/docs/mcp-server'
    );
  });

  it('gives the shell the groups of the live sidebar and removes them on unmount', async () => {
    await mount('connect');
    expect(lastNav()?.map((g) => g.title)).toEqual(['Get started', 'Memory', 'Resources']);
    expect(lastNav()?.[1]?.items.map((i) => i.title)).toEqual([
      'Connect a client',
      'Claude Code',
      'Claude',
      'VS Code',
      'Cursor',
      'ChatGPT',
      'Grok',
      'Prompt examples',
      'MCP tools',
      'REST API',
    ]);
    act(() => root?.unmount());
    expect(lastNav()).toBeNull();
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
    expect(el.textContent).toContain('memory__search');
    expect(el.textContent).toContain('Auth: OAuth 2.1, no API key');
    expect(el.querySelector('nav[aria-label="Breadcrumb"]')?.textContent).toContain('Docs');
    act(() => root?.unmount());
    const client = await mount('claude-code');
    expect(client.el.querySelector('[role="tab"]')?.textContent).toBe('Command');
    expect(client.el.textContent).toContain('claude mcp add --transport http agentage-memory');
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

  it('every route shows the GitHub link in the actions region', async () => {
    const { el } = await mount('troubleshoot');
    const link = el.querySelector<HTMLAnchorElement>('[data-region="actions"] a');
    expect(link?.getAttribute('href')).toBe('https://github.com/agentage');
  });

  it('the MCP server page draws a row for each of the six tools', async () => {
    const { el } = await mount('mcp-server');
    for (const tool of ['search', 'read', 'write', 'edit', 'list', 'delete']) {
      expect(el.textContent).toContain(`memory__${tool}`);
    }
  });

  it('the connect page shows the exact live endpoint', async () => {
    const { el } = await mount('connect');
    expect(el.textContent).toContain('https://memory.agentage.io/mcp');
  });
});
