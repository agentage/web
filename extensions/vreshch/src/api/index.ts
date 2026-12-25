import { type ApiContext } from '@agentage/extension';
import { z } from 'zod';
import { ContactSchema } from './contact.schema.js';
import { sendContact } from './mailer.js';
import { createSlidingLimit } from './sliding-limit.js';

// Mounted at /api/vreshch; one route, the contact form of the site.
export const create = (ctx: ApiContext): void => {
  const limit = createSlidingLimit();
  const spec = { summary: 'Send a message with the contact form', scope: 'public' } as const;
  const full = { ...spec, input: ContactSchema, output: z.object({}) };
  ctx.route('post', '/contact', full, async ({ input, ip }) => {
    // A bot that fills the hidden field reads success and sends nothing.
    if (input.website?.trim()) return {};
    limit(ip);
    await sendContact(ctx, input);
    return {};
  });
};
