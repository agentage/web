/** The prose and the example of one REST route. */
export interface EndpointText {
  group: string;
  /** Replaces the summary of the contract when that one speaks to developers of the extension. */
  summary?: string;
  description: string;
  /** Texts for parameters of this route only; the shared ones are in PARAM_TEXTS. */
  params?: Record<string, string>;
  /** The curl example: a path sample that is not the shared one, a query, a JSON body. */
  sample?: { path?: string; query?: string; body?: object };
  /** Only the signed-in app may call the route, so it has no curl example. */
  appOnly?: true;
  result?: object;
  errors?: readonly (readonly [status: string, code: string, meaning: string])[];
}

export const UPDATED = '2026-12-20T09:30:00+00:00';

export const PARAM_TEXTS: Record<string, string> = {
  memory: 'The name of the memory. Your first memory is `default`.',
  path: 'The path in the memory as one URL-encoded segment: `work/plan.md` is `work%2Fplan.md`.',
  id: 'The id of the token.',
  folder: 'Only this folder, with no leading slash. Omit it for the whole memory.',
  depth: 'Folder levels to show: 1 or 2. The default is 2, and a higher value counts as 2.',
  tags: 'Tags split by commas. A note must have all of them.',
  cursor: 'The `nextCursor` of the previous answer, unchanged.',
  body: 'The markdown body, with no frontmatter.',
};
