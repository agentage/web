import { startTestServer } from '@agentage/extension';
import { describe, expect, it } from 'vitest';
import { create } from './index.js';

describe('the components api', () => {
  it('serves robots.txt at the root and under /api/components, byte for byte the old text', async () => {
    const server = await startTestServer({ create, caller: null });
    try {
      for (const path of ['/robots.txt', '/api/components/robots.txt']) {
        const res = await server.fetch(path);
        expect(res.status, path).toBe(200);
        expect(res.headers.get('content-type'), path).toContain('text/plain');
        expect(await res.text(), path).toBe('User-agent: *\nDisallow: /\n');
      }
    } finally {
      await server.close();
    }
  });

  it('answers 404 for the root files that the old site does not have', async () => {
    const server = await startTestServer({ create, caller: null });
    try {
      for (const path of ['/llms.txt', '/favicon.ico']) {
        expect((await server.fetch(path)).status, path).toBe(404);
      }
    } finally {
      await server.close();
    }
  });
});
