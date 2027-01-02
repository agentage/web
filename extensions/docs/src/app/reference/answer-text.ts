import { parseJson } from '../../lib/docs/reference/body-text.js';
import type { HostAnswer } from '../host-call.js';

const MAX_TEXT = 20_000;

// An answer can hold a secret that the host shows once; the page never prints one.
const SECRET_KEY = /token|secret|password|api_?key/i;
const hideText = (value: unknown): unknown => (typeof value === 'string' ? '<hidden>' : value);

// A list of objects stays as it is: `tokens` of GET /tokens has names and dates, no secret.
const hideIn = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(hideText);
  if (!value || typeof value !== 'object') return hideText(value);
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, hideIn(v)]));
};

const hideSecret = (key: string, value: unknown): unknown =>
  SECRET_KEY.test(key) ? hideIn(value) : value;

/** The answer as text for the page: JSON with indents, and a long one cut. */
export const answerText = ({ text, size, contentType }: HostAnswer): string => {
  if (text === null) return `A file: ${contentType || 'unknown type'}, ${size} bytes.`;
  if (!text) return 'No body.';
  const json = parseJson(text);
  const full = json === undefined ? text : JSON.stringify(json, hideSecret, 2);
  const rest = full.length - MAX_TEXT;
  return rest > 0 ? `${full.slice(0, MAX_TEXT)}\n... ${rest} more characters` : full;
};

/** True for the 404 of the router itself: it does not know the id, or the extension has no such route. */
export const isNotServed = ({ status, text }: HostAnswer): boolean => {
  if (status !== 404) return false;
  const body = parseJson(text ?? '') as { error?: { message?: string } } | undefined;
  const message = body?.error?.message;
  return !message || message === 'Not found' || message.endsWith(' is not installed');
};
