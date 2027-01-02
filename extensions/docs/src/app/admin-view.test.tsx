// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, click, mount, type MountOptions } from '@agentage/extension/app/test-host';
import { SOURCES } from '../lib/docs/reference/sources.js';
import App from './index.js';

const CLOUD = { kind: 'cloud', url: 'https://docs.example.test' } as const;
const PATHS = ['reference', 'reference/nope', ...SOURCES.map((s) => `reference/${s.id}`)];

const open = (path: string, options: MountOptions = {}, query: Record<string, string> = {}) =>
  mount(<App />, { id: 'docs', route: { path, query }, ...options });
const switchOf = (el: Element) => el.querySelector('[role=switch]');
const ROWS = 'nav[aria-label$="reference"] a, nav[aria-label="Admin APIs"] a';
const linksOf = (el: Element) => [...el.querySelectorAll(ROWS)].map((a) => a.textContent);
const sessionWith = (user: object | null) =>
  vi.fn(async () => new Response(JSON.stringify({ host: { kind: 'cloud' }, user })));
const turnOn = () => localStorage.setItem('agentage.docs.api-reference', 'on');

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('the switch of the API reference, for an admin', () => {
  it.each(PATHS)('is off at first, and /%s is not found', async (path) => {
    const { el, record } = await open(path);
    expect(switchOf(el)?.getAttribute('aria-checked')).toBe('false');
    expect(el.textContent).toContain('Not found');
    expect(el.textContent).not.toMatch(/GET|MCP tools/);
    expect(linksOf(el)).toEqual([]);
    expect(record.pageLinks ?? []).toEqual([]);
  });

  it('on a guide page it shows the tabs and the rows, and takes them back', async () => {
    const { el, record } = await open('connect');
    await click(switchOf(el));
    await vi.waitFor(() => expect(linksOf(el)).toContain('Introduction'));
    expect(linksOf(el)).toHaveLength(SOURCES.length + 1);
    expect(record.pageLinks?.map((l) => l.path)).toEqual(['', 'reference']);
    await click([...el.querySelectorAll(ROWS)].find((a) => a.textContent === 'Code factory'));
    expect(record.pages.at(-1)).toBe('reference/agentage-code-factory');
    await click(switchOf(el));
    expect(linksOf(el)).not.toContain('Introduction');
    expect(record.pageLinks ?? []).toEqual([]);
  });

  it('stays on after a new load, and marks only the open page', async () => {
    turnOn();
    const { el } = await open('reference/cloud');
    await vi.waitFor(() => expect(el.querySelector('h1')?.textContent).toBe('Cloud API'));
    expect(el.textContent).toContain('admin only');
    await vi.waitFor(() => expect(linksOf(el)).toContain('Cloud'));
    const current = [...el.querySelectorAll('nav a[aria-current=page]')].map((a) => a.textContent);
    expect(current).toEqual(['Cloud']);
  });

  it('the search of the shell filters the rows', async () => {
    turnOn();
    const { el } = await open('connect', {}, { q: 'catal' });
    await vi.waitFor(() => expect(linksOf(el)).toContain('Catalog'));
    expect(linksOf(el)).not.toContain('Introduction');
  });
});

describe('who sees the reference on a cloud host, with the switch stored as on', () => {
  beforeEach(turnOn);

  it('an admin, by the role of the session', async () => {
    const fetched = sessionWith({ id: 'u-test', role: 'admin' });
    vi.stubGlobal('fetch', fetched);
    const { el } = await open('reference/memory', { at: CLOUD });
    await vi.waitFor(() => expect(el.querySelector('h1')?.textContent).toBe('Memory API'));
    expect(fetched).toHaveBeenCalledWith('/shell/session', expect.anything());
  });

  it('nothing shows while the role is read', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => undefined))
    );
    const { el, record } = await open('reference/memory', { at: CLOUD });
    expect(el.textContent).toBe('');
    expect(record.pageLinks ?? []).toEqual([]);
  });

  it.each([
    ['a user with no role', sessionWith({ id: 'u-test' })],
    ['a user when the session cannot be read', vi.fn(async () => Promise.reject(new Error('x')))],
  ])('not %s', async (_, fetched) => {
    vi.stubGlobal('fetch', fetched);
    const { el, record } = await open('reference/memory', { at: CLOUD });
    await vi.waitFor(() => expect(el.textContent).toContain('Not found'));
    expect(switchOf(el)).toBeNull();
    expect(linksOf(el)).toEqual([]);
    expect(record.pageLinks ?? []).toEqual([]);
  });

  it('not a signed-out reader, and the session is not read for them', async () => {
    const fetched = sessionWith(null);
    vi.stubGlobal('fetch', fetched);
    const { el, record } = await open('reference/memory', { at: CLOUD, user: null });
    expect(el.textContent).toContain('Not found');
    expect(switchOf(el)).toBeNull();
    expect(record.pageLinks ?? []).toEqual([]);
    expect(fetched).not.toHaveBeenCalled();
  });
});
