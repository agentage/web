import { fail, type PartContext } from '@agentage/extension';
import { type Contact } from './contact.schema.js';

const RESEND = 'https://api.resend.com/emails';
const TIMEOUT_MS = 10_000;

const ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};
const escapeHtml = (value: string): string => value.replace(/[&<>"']/g, (c) => ENTITIES[c] ?? c);

const htmlOf = ({ name, email, message }: Contact): string =>
  `<div style="font-family:sans-serif;font-size:15px;line-height:1.6;color:#374a60;">
  <p><strong>Name:</strong> ${escapeHtml(name)}</p>
  <p><strong>Email:</strong> ${escapeHtml(email)}</p>
  <p><strong>Message:</strong></p>
  <p style="white-space:pre-wrap;">${escapeHtml(message)}</p>
</div>`;

const unavailable = () =>
  fail('UNAVAILABLE', 'Could not send your message. Please email me directly.');

const post = (key: string, body: object): Promise<Response> =>
  fetch(RESEND, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

// The kit refuses an empty secret, so resend "off" is the no-mail value.
const configOf = ({ secrets, settings }: PartContext) => {
  const [to, from] = [String(settings['contactTo'] ?? ''), String(settings['contactFrom'] ?? '')];
  const key = secrets.resend;
  return key && key !== 'off' && to && from ? { key, to, from } : undefined;
};

export const sendContact = async (ctx: PartContext, contact: Contact): Promise<void> => {
  const config = configOf(ctx);
  if (!config) {
    ctx.log.warn('contact mail not sent: the resend secret or a mail setting is not set');
    throw unavailable();
  }
  const res = await post(config.key, {
    from: config.from,
    to: [config.to],
    reply_to: contact.email,
    subject: `New message from ${contact.name} via vreshch.com`,
    html: htmlOf(contact),
  }).catch((err: unknown) => {
    ctx.log.error(err);
    throw unavailable();
  });
  if (res.ok) return;
  // Only the error name: the message of the mail service can repeat an address.
  const { name } = (await res.json().catch(() => ({}))) as { name?: unknown };
  ctx.log.error(new Error(`resend send failed (${res.status}): ${String(name ?? 'unknown')}`));
  throw unavailable();
};

declare module '@agentage/extension' {
  interface Secrets {
    resend?: string;
  }
}
