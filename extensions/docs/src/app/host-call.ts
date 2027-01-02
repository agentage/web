// The one place that calls past `/api/docs`, which is all that `useAppHost().api` reaches.
const TIMEOUT_MS = 30_000;

/** The role of the signed-in user, or null. `useAppHost().user` does not carry it. */
export const readRole = async (): Promise<string | null> => {
  const res = await fetch('/shell/session', { signal: AbortSignal.timeout(TIMEOUT_MS) });
  const session = (await res.json()) as { user?: { role?: string } | null };
  return session.user?.role ?? null;
};

export interface HostAnswer {
  status: number;
  ms: number;
  contentType: string;
  /** The text of the answer; null when the answer is a file. */
  text: string | null;
  size: number;
}

const isText = (type: string) => /json|^text\/|xml|javascript/.test(type);

const answerOf = async (res: Response, started: number): Promise<HostAnswer> => {
  const data = await res.arrayBuffer();
  const contentType = res.headers.get('content-type') ?? '';
  return {
    status: res.status,
    ms: Math.round(performance.now() - started),
    contentType,
    text: isText(contentType) ? new TextDecoder().decode(data) : null,
    size: data.byteLength,
  };
};

/** One real call of `/api/<id>/...` on this host; the host adds the session of the reader. */
export const callHost = async (
  method: string,
  path: string,
  body?: string
): Promise<HostAnswer> => {
  const started = performance.now();
  const res = await fetch(path, {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT_MS),
    ...(body !== undefined && { headers: { 'content-type': 'application/json' }, body }),
  });
  return answerOf(res, started);
};
