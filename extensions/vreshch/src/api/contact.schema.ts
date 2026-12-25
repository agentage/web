import { z } from 'zod';

export const ContactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().pipe(z.email()).pipe(z.string().max(200)),
  message: z.string().trim().min(1).max(5000),
  // The hidden field of the form: a person leaves it empty.
  website: z.string().optional(),
});

export type Contact = z.output<typeof ContactSchema>;
