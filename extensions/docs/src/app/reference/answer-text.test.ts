import { describe, expect, it } from 'vitest';
import { answerText } from './answer-text.js';

const shown = (value: unknown) =>
  JSON.parse(
    answerText({
      status: 200,
      ms: 1,
      contentType: 'application/json',
      text: JSON.stringify(value),
      size: 1,
    })
  );

describe('the secrets of an answer', () => {
  it('hides the text of a secret, also inside an object or a list', () => {
    expect(shown({ token: 'x', api_key: { value: 'x', uses: 2 }, secrets: ['x'] })).toEqual({
      token: '<hidden>',
      api_key: { value: '<hidden>', uses: 2 },
      secrets: ['<hidden>'],
    });
  });

  it('keeps the rows of a list of tokens, and hides a secret in a row', () => {
    const rows = { tokens: [{ id: 'a', name: 'laptop', token: 'x' }], tokensIn: 7 };
    expect(shown(rows)).toEqual({
      tokens: [{ id: 'a', name: 'laptop', token: '<hidden>' }],
      tokensIn: 7,
    });
  });
});
