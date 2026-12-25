import { fail } from '@agentage/extension';

const WINDOW_MS = 10 * 60 * 1000;
const MAX = 5;

// A sliding window, 5 messages in any 10 minutes from one address, as vreshch.com always had.
export const createSlidingLimit = (now = () => Date.now()) => {
  const hits = new Map<string, number[]>();
  const sweep = (t: number): void => {
    for (const [ip, times] of hits) {
      const fresh = times.filter((time) => t - time < WINDOW_MS);
      if (fresh.length) hits.set(ip, fresh);
      else hits.delete(ip);
    }
  };
  const limit = (ip: string): void => {
    const t = now();
    sweep(t);
    const recent = hits.get(ip) ?? [];
    if (recent.length >= MAX) {
      const retryAfter = Math.ceil(((recent[0] ?? t) + WINDOW_MS - t) / 1000);
      throw fail('RATE_LIMITED', 'Too many requests, please try again later.', { retryAfter });
    }
    hits.set(ip, [...recent, t]);
  };
  return Object.assign(limit, { size: () => hits.size });
};
