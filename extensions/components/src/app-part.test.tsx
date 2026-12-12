// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, mount } from '@agentage/extension/app/test-host';
import App from './app/index.js';

afterEach(cleanup);

const at = (path: string, query: Record<string, string> = {}) => ({
  id: 'components',
  route: { path, query },
  reply: () => null,
});

describe('the app part', () => {
  it('sets the three section tabs and renders the home page', async () => {
    const { record, el } = await mount(<App />, at(''));
    expect(record.pageLinks?.map((p) => p.title)).toEqual([
      'Components',
      'Patterns',
      'Getting started',
    ]);
    expect(el.textContent).toContain('components');
  });

  it('names the tab Agentage Components on the first load and after a route change', async () => {
    const { el } = await mount(<App />, at(''));
    expect(document.title).toBe('Agentage Components');
    const a = document.createElement('a');
    a.setAttribute('href', '/components/forms/input');
    el.appendChild(a);
    a.click();
    expect(document.title).toBe('Agentage Components');
  });

  it('gives the shell the npm and GitHub links as pinned actions', async () => {
    const { record } = await mount(<App />, at(''));
    expect(record.actions?.map((a) => [a.label, a.pinned])).toEqual([
      ['npm', true],
      ['GitHub', true],
    ]);
    expect(record.actions?.every((a) => a.href?.startsWith('https://'))).toBe(true);
  });

  it('moves the Theming page under Getting started', async () => {
    const { record } = await mount(<App />, at('theming'));
    expect(record.pages).toEqual(['install/theming']);
  });

  it('shows the patterns overview at the Patterns root, with no redirect', async () => {
    const { record, el } = await mount(<App />, at('patterns'));
    expect(record.pages).toEqual([]);
    expect(el.textContent).toContain('Patterns');
  });

  it('keeps a library link inside the shell', async () => {
    const { record, el } = await mount(<App />, at('install'));
    const a = document.createElement('a');
    a.setAttribute('href', '/components/forms/input');
    el.appendChild(a);
    a.click();
    expect(record.pages.at(-1)).toBe('forms/input');
    a.setAttribute('target', '_blank');
    a.click();
    expect(record.pages.length).toBe(1);
  });
});
