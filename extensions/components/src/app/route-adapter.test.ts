import { describe, expect, it, vi } from 'vitest';
import { catalogPath, pageOfHref, shellPage, shellRoute } from './route-adapter.js';

describe('the route adapter', () => {
  it('maps shell pages to catalog paths and back', () => {
    expect(catalogPath('')).toBe('/');
    expect(catalogPath('install')).toBe('/install');
    expect(catalogPath('components')).toBe('/components');
    expect(catalogPath('install/theming')).toBe('/theming');
    expect(catalogPath('patterns')).toBe('/components/patterns');
    expect(shellPage('/theming')).toBe('install/theming');
    expect(catalogPath('forms/button/')).toBe('/components/forms/button');
    expect(shellPage('/components/forms/button')).toBe('forms/button');
    expect(shellPage('/components')).toBe('components');
    expect(shellPage('/')).toBe('');
    expect(shellPage('/install#setup')).toBe('install');
  });

  it('gives the pages the path, a shell href and a navigate that takes a catalog path', () => {
    const navigate = vi.fn();
    const route = shellRoute('components', 'forms', navigate);
    expect(route.path).toBe('/components/forms');
    expect(route.hrefOf('/theming')).toBe('/components/install/theming');
    expect(route.hrefOf('/')).toBe('/components/');
    expect(route.hrefOf('/components/forms/input')).toBe('/components/forms/input');
    route.navigate('/components/forms/input');
    expect(navigate).toHaveBeenCalledWith('forms/input');
  });

  it('follows an old route to the page that holds it', () => {
    const navigate = vi.fn();
    expect(shellRoute('components', 'overlays/modal', navigate).path).toBe(
      '/components/overlays/dialog'
    );
    shellRoute('components', '', navigate).navigate('/components/overlays/modal');
    expect(navigate).toHaveBeenCalledWith('overlays/dialog');
  });

  it('reads the page of a plain href of the own shell path only', () => {
    expect(pageOfHref('components', '/components/forms/input')).toBe('forms/input');
    expect(pageOfHref('components', '/components/')).toBe('');
    expect(pageOfHref('components', '/docs/guide')).toBeUndefined();
    expect(pageOfHref('components', 'https://example.com/components/x')).toBeUndefined();
  });
});
