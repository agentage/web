import { test as base } from '@playwright/test';

// No test visit reaches the analytics account: an empty script answers in place of the tag.
export const test = base.extend({
  context: async ({ context }, use) => {
    await context.route(/googletagmanager|google-analytics/, (route) =>
      route.fulfill({ contentType: 'text/javascript', body: '' })
    );
    await use(context);
  },
});
