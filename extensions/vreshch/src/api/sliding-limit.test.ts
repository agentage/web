import { describe, expect, it } from 'vitest';
import { createSlidingLimit } from './sliding-limit.js';

const MINUTE = 60 * 1000;

describe('the message limit', () => {
  it('slides: a place is free ten minutes after the first message, not all five', () => {
    let now = 0;
    const limit = createSlidingLimit(() => now);
    for (let i = 0; i < 5; i++, now += MINUTE) limit('a');
    now = 10 * MINUTE - 1;
    expect(() => limit('a')).toThrow('Too many requests');
    now = 10 * MINUTE;
    limit('a');
    expect(() => limit('a')).toThrow('Too many requests');
  });

  it('forgets an address with no recent message', () => {
    let now = 0;
    const limit = createSlidingLimit(() => now);
    limit('a');
    now = 10 * MINUTE;
    limit('b');
    expect(limit.size()).toBe(1);
  });
});
