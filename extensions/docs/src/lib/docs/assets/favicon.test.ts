import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FAVICON_BASE64 } from './favicon.js';

// The binary file beside the constant stays the source; a drift between the two fails here.
describe('the favicon constant', () => {
  it('is the bytes of the binary file beside it', () => {
    const file = readFileSync(new URL('./favicon.ico', import.meta.url));
    expect(Buffer.from(FAVICON_BASE64, 'base64').equals(file)).toBe(true);
  });

  it('is the 4993 byte icon of the old site', () => {
    expect(Buffer.from(FAVICON_BASE64, 'base64')).toHaveLength(4993);
  });
});
