// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestRecord, TestHost } from '@agentage/extension/app/test-host';
import App from './app/index.js';
import { CLIENTS } from './lib/docs/content/client-defs.js';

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

describe('the connect path and the rows', () => {
  it('the overview leads to every client page before the other texts, and to the connect path', async () => {
    const { el, record } = await mount('');
    const links = [...el.querySelectorAll('section#connect-your-ai li a')];
    expect(links.map((a) => a.getAttribute('href'))).toEqual(
      [...CLIENTS.map((c) => c.slug), 'connect'].map((slug) => `/docs/${slug}`)
    );
    const next = el.querySelector('nav[aria-label="Previous and next page"] button');
    await act(async () => (next as HTMLElement).click());
    expect(record.pages).toEqual(['claude']);
  });

  it.each(CLIENTS.map((c) => c.slug))('%s has the same three parts', async (slug) => {
    const { el } = await mount(slug);
    const ids = [...el.querySelectorAll('section[id]')].map((s) => s.id);
    expect(ids).toEqual(['setup', 'check', 'whats-next']);
    for (const path of ['prompt-examples', 'troubleshoot'])
      expect(el.querySelector(`a[href="/docs/${path}"]`), path).not.toBeNull();
  });

  it.each(CLIENTS)('$slug starts with its one button, before the steps', async (c) => {
    const { el } = await mount(c.slug);
    const href = c.action.type === 'link' ? c.action.href : null;
    const button = [...el.querySelectorAll('[data-slot="button"], [data-slot="copy-button"]')].find(
      (b) => b.textContent?.includes(c.action.label)
    );
    expect(button?.getAttribute('href') ?? null).toBe(href);
    expect(button?.closest('section')).toBeNull();
    if (c.action.type === 'copy') expect(el.textContent).toContain(c.action.command);
  });

  it('a page with no row in the menu leads back to its parent in the breadcrumb and the pager', async () => {
    const { el, record } = await mount('connectors');
    const crumbs = el.querySelector('nav[aria-label="Breadcrumb"]');
    expect(crumbs?.textContent).toContain('Connect to platform');
    await act(async () => crumbs?.querySelector<HTMLElement>('a[href="/docs/connect"]')?.click());
    const pager = el.querySelector('nav[aria-label="Previous and next page"]');
    expect(pager?.textContent).toContain('PreviousOther clients');
    expect(pager?.textContent).toContain('NextPrompt examples');
    expect(record.pages).toEqual(['connect']);
  });

  it('an open tool row says when to use the tool, its errors, its scope and its hints', async () => {
    const { el } = await mount('mcp-tools');
    const row = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('memory_delete')
    );
    expect(row?.className).toContain('cursor-pointer');
    await act(async () => row?.click());
    const open = row?.closest('[data-slot="collapsible"]');
    for (const text of ['Scope memory:write. Destructive.', 'When to use', 'Errors', 'required'])
      expect(open?.textContent).toContain(text);
    expect([...(open?.querySelectorAll('th') ?? [])].map((h) => h.textContent)).toEqual([
      'Name',
      'Type and description',
    ]);
  });
});
