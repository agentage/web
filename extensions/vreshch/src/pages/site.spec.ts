import { expect, type Page } from '@playwright/test';
import { test } from './test-browser.js';

const TAG = 'https://www.googletagmanager.com/gtag/js?id=G-LKZRLM88BQ';

// A policy refusal and a script fault both land in the console.
const watch = (page: Page): string[] => {
  const errors: string[] = [];
  page.on('console', (m) => void (m.type() === 'error' && errors.push(m.text())));
  page.on('pageerror', (err) => void errors.push(err.message));
  return errors;
};

for (const path of [
  '/',
  '/interests',
  '/projects',
  '/blog',
  '/contacts',
  '/blog/everything-is-code',
])
  test(`${path} loads with no console error and no broken image`, async ({ page }) => {
    const errors = watch(page);
    await page.goto(path, { waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toBeVisible();
    const images = page.locator('img');
    for (const image of await images.all()) {
      if (!(await image.isVisible())) continue;
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(() => image.evaluate((i) => (i as unknown as { naturalWidth: number }).naturalWidth))
        .not.toBe(0);
    }
    expect(errors).toEqual([]);
  });

test('both chemistry demos draw', async ({ page }) => {
  await page.goto('/projects');
  await expect(page.locator('.jcmolview canvas')).toBeVisible();
  const drawn = page.locator('.molpad-content svg.molsvg *');
  await expect.poll(() => drawn.count()).toBeGreaterThan(20);
});

test('the theme starts dark and the choice stays after a reload', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.getByRole('button', { name: 'Toggle theme' }).first().click();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
});

test('the analytics tag loads and an outbound click is an event', async ({ page }) => {
  await page.context().route('https://agentage.io/**', (route) => route.fulfill({ body: '' }));
  const tag = page.waitForRequest(TAG);
  await page.goto('/projects');
  await tag;
  const calls = () =>
    page.evaluate(() => {
      const { dataLayer = [] } = globalThis as unknown as { dataLayer?: ArrayLike<unknown>[] };
      return dataLayer.map((call) => [call[0], call[1]].map(String).join(' '));
    });
  await expect.poll(calls).toContain('config G-LKZRLM88BQ');
  const popup = page.waitForEvent('popup');
  await page.locator('main a[target="_blank"]').first().click();
  await (await popup).close();
  expect(await calls()).toContain('event outbound_click');
});
