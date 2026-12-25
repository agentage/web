import { readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';
import { test } from './test-browser.js';

const API = '/api/vreshch/contact';
const THANKS = 'Thanks - your message is on its way.';

const submit = async (page: Page) => {
  await page.goto('/contacts');
  await page.getByLabel('Name', { exact: true }).fill('Test');
  await page.getByLabel('Email', { exact: true }).fill('test@example.test');
  await page.getByLabel('Message', { exact: true }).fill('A test message');
  await page.getByRole('button', { name: 'Send Message' }).click();
};
// The answer comes from the browser: the request never leaves it.
const answer = (page: Page, status: number, json: object) =>
  page.route(`**${API}`, (route) => route.fulfill({ status, json }));

test('a sent message shows the thanks and clears the form', async ({ page }) => {
  await answer(page, 200, { success: true, data: {} });
  await submit(page);
  await expect(page.getByText(THANKS)).toBeVisible();
  await expect(page.getByLabel('Message', { exact: true })).toHaveValue('');
});

for (const [code, status, text] of [
  ['VALIDATION_ERROR', 400, 'Please check your name, email, and message.'],
  ['RATE_LIMITED', 429, 'Too many requests, please try again later.'],
  ['INTERNAL', 500, 'Something went wrong. Please try again.'],
] as const)
  test(`the error ${code} has its own text and keeps the message`, async ({ page }) => {
    await answer(page, status, { success: false, error: { code, message: 'x' } });
    await submit(page);
    await expect(page.getByText(text)).toBeVisible();
    await expect(page.getByLabel('Message', { exact: true })).toHaveValue('A test message');
  });

test('the real api with the secret "off" sends no mail and says so', async ({ page }) => {
  const secrets = JSON.parse(readFileSync('.agentage/secrets.json', 'utf8')) as { resend: string };
  expect(secrets.resend, 'a real key would send a mail').toBe('off');
  await submit(page);
  await expect(page.getByText('Could not send your message.')).toBeVisible();
});

test('the api refuses bad input and accepts a filled hidden field', async ({ request }) => {
  const valid = { name: 'Test', email: 'test@example.test', message: 'Hi' };
  expect((await request.post(API, { data: {} })).status()).toBe(400);
  expect((await request.post(API, { data: { ...valid, website: 'x' } })).status()).toBe(200);
  expect((await request.get(API)).status()).toBe(404);
});
