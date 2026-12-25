import { createTestContext, startTestServer } from '@agentage/extension';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { create } from './index.js';

type Server = Awaited<ReturnType<typeof startTestServer>>;
type Mail = Record<string, unknown> & { html: string };

const SETTINGS = { contactTo: 'to@example.test', contactFrom: 'Site <from@example.test>' };
const VALID = { name: ' Ann ', email: 'ann@example.test', message: 'Hi <b>there</b> & "you"' };
let server: Server | undefined;

const start = async (resend = 'test-key', settings: Record<string, string> = SETTINGS) => {
  const ctx = createTestContext({ secrets: { resend }, settings });
  server = await startTestServer({ create, ctx, caller: null });
};
afterEach(async () => {
  vi.unstubAllGlobals();
  await server?.close();
  server = undefined;
});

// No mail leaves: calls to the mail service are recorded and answered here.
const fakeMail = (answer: () => Promise<Response>) => {
  const real = globalThis.fetch;
  const calls: { key: string | null; mail: Mail }[] = [];
  vi.stubGlobal('fetch', (url: string | URL, init: RequestInit = {}) => {
    if (!String(url).startsWith('https://api.resend.com/')) return real(url, init);
    const key = new Headers(init.headers).get('authorization');
    calls.push({ key, mail: JSON.parse(String(init.body)) as Mail });
    return answer();
  });
  return calls;
};
const sent = () => Promise.resolve(new Response('{"id":"1"}'));

const post = async (body: unknown, ip = '198.51.100.1') => {
  const res = await fetch(`${server?.url}/api/vreshch/contact`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  const json = (await res.json()) as { success: boolean; error?: { code: string } };
  return { status: res.status, success: json.success, code: json.error?.code, res };
};

describe('POST /api/vreshch/contact', () => {
  it('sends one mail with the escaped message, and the visitor as reply address', async () => {
    const calls = fakeMail(sent);
    await start();
    expect(await post(VALID)).toMatchObject({ status: 200, success: true });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.key).toBe('Bearer test-key');
    expect(calls[0]?.mail).toMatchObject({
      from: SETTINGS.contactFrom,
      to: [SETTINGS.contactTo],
      reply_to: VALID.email,
      subject: 'New message from Ann via vreshch.com',
    });
    expect(calls[0]?.mail.html).toContain('Hi &lt;b&gt;there&lt;/b&gt; &amp; &quot;you&quot;');
  });

  it.each([
    ['broken JSON', '{"name":'],
    ['no name', { ...VALID, name: '  ' }],
    ['a bad address', { ...VALID, email: 'ann' }],
    ['a long address', { ...VALID, email: `${'a'.repeat(200)}@example.test` }],
    ['no message', { ...VALID, message: '' }],
    ['a long message', { ...VALID, message: 'x'.repeat(5001) }],
  ])('refuses %s with 400 and sends nothing', async (_name, body) => {
    const calls = fakeMail(sent);
    await start();
    expect(await post(body)).toMatchObject({ status: 400, code: 'VALIDATION_ERROR' });
    expect(calls).toEqual([]);
  });

  it('answers success to a filled hidden field and sends nothing', async () => {
    const calls = fakeMail(sent);
    await start();
    const body = { ...VALID, website: 'https://spam.example' };
    for (let i = 0; i < 7; i++) expect(await post(body)).toMatchObject({ status: 200 });
    expect(calls).toEqual([]);
  });

  it('refuses the sixth message from one address, and only that address', async () => {
    const calls = fakeMail(sent);
    await start();
    for (let i = 0; i < 5; i++) expect((await post(VALID)).status).toBe(200);
    const sixth = await post(VALID);
    expect(sixth).toMatchObject({ status: 429, code: 'RATE_LIMITED' });
    expect(Number(sixth.res.headers.get('retry-after'))).toBeGreaterThan(0);
    expect((await post(VALID, '198.51.100.2')).status).toBe(200);
    expect(calls).toHaveLength(6);
  });

  it.each([
    ['the secret is off', 'off', SETTINGS],
    ['no receiver is set', 'test-key', { ...SETTINGS, contactTo: '' }],
    ['no sender is set', 'test-key', { ...SETTINGS, contactFrom: '' }],
    ['the settings are missing', 'test-key', {}],
  ])('answers 503 and calls no mail service when %s', async (_name, secret, settings) => {
    const calls = fakeMail(sent);
    await start(secret, settings);
    expect(await post(VALID)).toMatchObject({ status: 503, code: 'UNAVAILABLE' });
    expect(calls).toEqual([]);
  });

  it.each([
    ['refuses', () => Promise.resolve(new Response('{"name":"invalid_from"}', { status: 422 }))],
    ['answers no JSON', () => Promise.resolve(new Response('bad gateway', { status: 502 }))],
    ['cannot be reached', () => Promise.reject(new Error('offline'))],
  ])('answers 503 when the mail service %s', async (_name, answer) => {
    fakeMail(answer);
    await start();
    expect(await post(VALID)).toMatchObject({ status: 503, code: 'UNAVAILABLE' });
  });
});
