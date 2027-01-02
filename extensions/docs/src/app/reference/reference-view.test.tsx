// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, click, mount, type } from '@agentage/extension/app/test-host';
import { EXTENSIONS } from '../../lib/docs/reference/extensions.js';
import ReferenceView from './reference-view.js';

afterEach(cleanup);

const gone: string[] = [];
const open = (slug: string) =>
  mount(<ReferenceView slug={slug} go={(path) => void gone.push(path)} />, { id: 'docs' });
const rows = (el: Element) => [...el.querySelectorAll('section#routes [data-slot=collapsible]')];
const rowOf = (el: Element, name: string) =>
  rows(el).find((r) => r.querySelector('button')?.textContent?.startsWith(name));

describe('the pages of the API reference', () => {
  it('the introduction has a card for each extension and opens its page', async () => {
    const { el } = await open('reference');
    expect(el.querySelector('h1')?.textContent).toBe('API reference');
    expect(el.textContent).toContain('13 extension pages');
    await click([...el.querySelectorAll('button')].find((b) => b.textContent === 'Catalog'));
    expect(gone.at(-1)).toBe('reference/catalog');
    expect(document.title).toBe('API reference - docs - Agentage Memory');
  });

  it.each(EXTENSIONS)('$id: shows its facts, its routes and its tools', async (e) => {
    const { el } = await open(`reference/${e.id}`);
    expect(el.querySelector('h1')?.textContent).toContain(`${e.label} API`);
    expect(el.textContent).toContain(`https://${e.host}/api/${e.id}`);
    expect(el.textContent).toContain(e.version);
    expect(rows(el)).toHaveLength(e.routes.length);
    expect(!!el.querySelector('section#tools')).toBe(e.tools.length > 0);
  });

  it('an address of no page is not found', async () => {
    const { el } = await open('reference/nope');
    expect(el.textContent).toContain('Not found');
    await click(el.querySelector('button'));
    expect(gone.at(-1)).toBe('');
  });

  it('filters the routes by text and by scope', async () => {
    const { el } = await open('reference/memory');
    await type(el.querySelector('input'), 'graph');
    expect(rows(el)).toHaveLength(1);
    await type(el.querySelector('input'), 'no such route');
    expect(el.textContent).toContain('No route matches this filter.');
    await type(el.querySelector('input'), '');
    await click([...el.querySelectorAll('button')].find((b) => b.textContent === 'write'));
    expect(rows(el)).toHaveLength(7);
  });

  it('an open row has what it needs, takes and answers, with the call', async () => {
    const { el } = await open('reference/memory');
    const row = rowOf(el, 'GET/api/memory/memories/{memory}/graph');
    await click(row?.querySelector('button'));
    for (const text of ['memory:read', 'string, path, required', '404', 'curl', '"nodes"'])
      expect(row?.textContent).toContain(text);
  });

  it('an open tool has its inputs', async () => {
    const { el } = await open('reference/market');
    const tool = el.querySelector('section#tools [data-slot=collapsible]');
    await click(tool?.querySelector('button'));
    expect(tool?.textContent).toContain('1 to 100 characters');
  });
});
