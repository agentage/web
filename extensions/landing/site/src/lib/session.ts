// Pure helpers only: the client bundle and the node tests both import this file.
export const SESSION_API = '/shell/session';
export const DISCOVERY = '/.well-known/agentage.json';

export interface SessionUser {
  id: string;
  email?: string;
  name?: string;
}

export interface SessionResponse {
  user: SessionUser | null;
  signInUrl: string;
  signOut?: string;
}

const textOf = (value: unknown): string | undefined =>
  typeof value === 'string' && value ? value : undefined;

const recordOf = (value: unknown): Record<string, unknown> | null =>
  typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : null;

// Browsers read `\` as `/` and drop tabs and newlines, so both can leave the origin.
export const sameOriginPath = (value: unknown): string | undefined =>
  typeof value === 'string' && /^\/(?![/\\])[^\t\n\r]*$/.test(value) ? value : undefined;

const userOf = (value: unknown): SessionUser | null => {
  const user = recordOf(value);
  const id = textOf(user?.['id']);
  if (!id) return null;
  return { id, email: textOf(user?.['email']), name: textOf(user?.['name']) };
};

// null: not a usable session answer, so the caller falls back to the discovery issuer.
export function sessionFrom(body: unknown): SessionResponse | null {
  const answer = recordOf(body);
  if (!answer) return null;
  const user = userOf(answer['user']);
  const signInUrl = textOf(answer['signIn']) ?? '';
  if (user) return { user, signInUrl, signOut: sameOriginPath(answer['signOut']) };
  return answer['user'] === null && signInUrl ? { user: null, signInUrl } : null;
}

export const displayName = (user: SessionUser): string => user.name || user.email || user.id;

// Stands in for the origin of a relative base (the local app host), which must stay relative.
const RELATIVE = 'http://relative.invalid';

// Replaces `next` so the AS returns the visitor to the return address, not the site root.
export function signInHref(base: string, returnTo?: string): string {
  if (!returnTo) return base;
  const url = new URL(base, RELATIVE);
  url.searchParams.set('next', returnTo);
  return url.origin === RELATIVE ? `${url.pathname}${url.search}` : url.href;
}

// The MCP catalog favorites page lives on the sibling catalog host under /mcp.
// Derived client-side from the current hostname (marketing pages are static, so the
// runtime SITE_FQDN never reaches the client): agentage.io -> catalog.agentage.io,
// dev.agentage.io -> catalog.dev.agentage.io; localhost -> the local catalog dev.
export function catalogFavoritesUrl(hostname: string): string {
  const host = hostname.trim().toLowerCase();
  if (!host || host === 'localhost' || host === '127.0.0.1') {
    return 'http://localhost:3000/mcp/favorites';
  }
  return `https://catalog.${host}/mcp/favorites`;
}

// The platform issuer when discovery cannot be read.
const FALLBACK_ISSUER = 'https://auth.agentage.io';

// No session route (the root static export answers 404): signed out, signing in at the discovery issuer.
export async function signedOutSession(get: typeof fetch): Promise<SessionResponse> {
  const issuer = await get(DISCOVERY, { headers: { accept: 'application/json' } })
    .then(async (res) => (res.ok ? ((await res.json()) as { issuer?: unknown }).issuer : null))
    .catch(() => null);
  const base = typeof issuer === 'string' && issuer ? issuer : FALLBACK_ISSUER;
  return { user: null, signInUrl: `${base}/sign-in` };
}
