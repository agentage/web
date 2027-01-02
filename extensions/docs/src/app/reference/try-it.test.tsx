// @vitest-environment jsdom
import { act } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, click, mount, type, type MountOptions } from '@agentage/extension/app/test-host';
import { EXTENSIONS } from '../../lib/docs/reference/extensions.js';
import { TryIt } from './try-it.js';

const CLOUD = { kind: 'cloud', url: 'https://docs.example.test' } as const;

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const open = async (name: string, options: MountOptions = {}) => {
  const extension = EXTENSIONS.find((e) => name.includes(` /api/${e.id}/`))!;
  const route = extension.routes.find((r) => `${r.method} ${r.path}` === name)!;
  const view = await mount(<TryIt extension={extension} route={route} />, options);
  const button = (text: string) =>
    [...view.el.querySelectorAll('button')].find((b) => b.textContent?.startsWith(text));
  const field = (label: string) => {
    const found = [...view.el.querySelectorAll('label')].find((l) =>
      l.textContent?.startsWith(label)
    );
    return view.el.querySelector(`[id="${found?.htmlFor}"]`);
  };
  return { ...view, button, field };
};

// The `type` of the kit sets only an <input>.
const typeBody = (el: Element | null, text: string) =>
  act(async () => {
    const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
    set?.call(el, text);
    el?.dispatchEvent(new Event('input', { bubbles: true }));
  });

const answers = (status: number, body: unknown, contentType = 'application/json') => {
  const text = typeof body === 'string' ? body : JSON.stringify(body);
  const fetched = vi.fn(
    async (_url: string, _init: RequestInit) =>
      new Response(text, { status, headers: { 'content-type': contentType } })
  );
  vi.stubGlobal('fetch', fetched);
  return fetched;
};

const PLACES = 'GET /api/marketplace/places';
const GRAPH = 'GET /api/memory/memories/{memory}/graph';
const CREATE = 'POST /api/memory/memories';

describe('Try it in the open row', () => {
  it('sends a GET to its own origin and shows the status, the time and the answer', async () => {
    const fetched = answers(200, { success: true, data: { places: ['here'] } });
    const { el, button } = await open(PLACES);
    await click(button('Send'));
    expect(fetched).toHaveBeenCalledTimes(1);
    const [url, init] = fetched.mock.calls[0]!;
    expect(url).toBe('/api/marketplace/places');
    expect(init).toMatchObject({ method: 'GET', credentials: 'same-origin' });
    expect(new Headers(init.headers).has('authorization')).toBe(false);
    const result = el.querySelector('[role=status]')?.textContent;
    expect(result).toContain('200');
    expect(result).toMatch(/\d+ ms/);
    expect(result).toContain('here');
  });

  it('waits for the path field, and the cURL call follows it', async () => {
    const fetched = answers(200, {});
    const { el, button, field } = await open(GRAPH);
    expect(button('Send')?.disabled).toBe(true);
    expect(el.textContent).toContain('Fill memory first.');
    await type(field('memory'), 'my work');
    expect(el.textContent).toContain('/api/memory/memories/my%20work/graph');
    await click(button('Send'));
    expect(fetched.mock.calls[0]?.[0]).toBe('/api/memory/memories/my%20work/graph');
  });

  it('keeps the optional fields behind a button', async () => {
    const { el, button, field } = await open('GET /api/marketplace/extensions');
    expect(field('limit')).toBeNull();
    await click(button('Show 5 optional fields'));
    expect(document.activeElement?.tagName).toBe('INPUT');
    await type(field('limit'), '2');
    expect(el.textContent).toContain('/api/marketplace/extensions?limit=2');
  });

  it('a write asks first; an edit or Cancel takes the question back', async () => {
    const fetched = answers(201, { success: true });
    const { el, button, field } = await open(CREATE);
    await click(button('Send'));
    expect(el.textContent).toContain('This call changes your real data');
    await click(button('Cancel'));
    await click(button('Send'));
    await typeBody(field('Body'), '{"name":"work"}');
    expect(button('Confirm')).toBeUndefined();
    expect(fetched).not.toHaveBeenCalled();
    await click(button('Send'));
    await click(button('Confirm and send POST'));
    expect(fetched.mock.calls[0]?.[1]).toMatchObject({ method: 'POST', body: '{"name":"work"}' });
  });

  it('does not send a body that is not JSON', async () => {
    const { el, button, field } = await open(CREATE);
    await typeBody(field('Body'), '{');
    expect(button('Send')?.disabled).toBe(true);
    expect(el.textContent).toContain('Correct the JSON first.');
  });

  it('signed out: a token route asks for a sign-in, a public route can be sent', async () => {
    const signedOut = { user: null, at: CLOUD };
    const { button, record } = await open(GRAPH, signedOut);
    expect(button('Send')).toBeUndefined();
    await click(button('Sign in to try'));
    expect(record.auth).toEqual(['signIn']);
    cleanup();
    expect((await open(PLACES, signedOut)).button('Send')).toBeDefined();
  });

  it('a page-only route has no Send', async () => {
    const { button } = await open('GET /api/mcps/tokens');
    expect(button('Send')).toBeUndefined();
  });
});

describe('the answer of a call', () => {
  it.each(['Not found', 'marketplace is not installed'])(
    'says in plain words that this host does not serve the id: %s',
    async (message) => {
      answers(404, { success: false, error: { code: 'NOT_FOUND', message } });
      const { el, button } = await open(PLACES);
      await click(button('Send'));
      expect(el.textContent).toContain('This docs host does not forward this call');
      expect(el.textContent).not.toContain('NOT_FOUND');
    }
  );

  it('shows the 404 of the extension as it is', async () => {
    answers(404, { success: false, error: { code: 'NOT_FOUND', message: 'no listed x' } });
    const { el, button } = await open(PLACES);
    await click(button('Send'));
    expect(el.textContent).toContain('no listed x');
  });

  it('hides a token, names a file and cuts a long text', async () => {
    answers(200, { data: { token: 'very-secret', client_secret: 'very-secret', tokensIn: 7 } });
    const first = await open(PLACES);
    await click(first.button('Send'));
    expect(first.el.textContent).toContain('<hidden>');
    expect(first.el.textContent).not.toContain('very-secret');
    expect(first.el.textContent).toContain('"tokensIn": 7');
    answers(200, 'zip', 'application/zip');
    await click(first.button('Send'));
    expect(first.el.textContent).toContain('A file: application/zip, 3 bytes.');
    answers(200, 'x'.repeat(20_005), 'text/plain');
    await click(first.button('Send'));
    expect(first.el.textContent).toContain('... 5 more characters');
  });

  it('says when there is no answer', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Promise.reject(new TypeError('offline')))
    );
    const { el, button } = await open(PLACES);
    await click(button('Send'));
    expect(el.textContent).toContain('The host did not answer.');
  });
});
