import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Reads the exported home page: npm run build exports site/ to dist/pages/site before the tests.
const home = readFileSync('dist/pages/site/index.html', 'utf8');

// The attribute order in the HTML is not fixed: match the whole tag first, then each attribute.
const tagOf = (pattern: RegExp, what: string) => {
  const tag = home.match(pattern)?.[0];
  expect(tag, what).toBeTruthy();
  return tag as string;
};
const attrOf = (tag: string, name: string) => new RegExp(`${name}="([^"]*)"`, 'u').exec(tag)?.[1];

describe('the home page works with a keyboard and a screen reader', () => {
  it('keeps the closed mobile menu out of the tab order and announces its state', () => {
    const button = tagOf(/<button[^>]*aria-label="Toggle menu"[^>]*>/, 'the Toggle menu button');
    expect(attrOf(button, 'aria-expanded')).toBe('false');
    const id = attrOf(button, 'aria-controls');
    expect(id, 'aria-controls names an element of the page').toBeTruthy();
    const menu = tagOf(new RegExp(`<div[^>]*id="${id}"[^>]*>`), 'the menu box');
    expect(menu).toMatch(/\binert(?:="")?(?=[\s>])/);
  });

  it('gives the email field an accessible name', () => {
    const input = tagOf(/<input[^>]*aria-label="Email address"[^>]*>/, 'the email input');
    expect(attrOf(input, 'aria-label')).toBe('Email address');
  });
});
