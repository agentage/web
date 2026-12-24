// The prose and the examples of each REST route. Method, path, scope, parameters, types and the
// base status codes come from the contract (api-endpoints.ts). `result` is an example of `data`.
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

const UPDATED = '2026-12-20T09:30:00+00:00';
const REV = '3f1c9a0e8b2d4c5e6f708192a3b4c5d6e7f80912';
const NOTE = { path: 'work/plan.md', title: 'plan', updated: UPDATED };
const MEMORY = { name: 'work', files: 12, folders: 3, sizeBytes: 48211, updated: UPDATED };
const TOKEN = {
  id: 'tok_0123456789abcdef0123',
  label: 'Backup script',
  scopes: ['memory:read'],
  createdAt: UPDATED,
  expiresAt: '2027-03-20T09:30:00+00:00',
};
const WRITTEN = { path: 'work/plan.md', rev: REV, updated: UPDATED };
const APP_ONLY = 'Only the signed-in app can call this route. A personal token gets 403.';
const WRITE_ERRORS = [
  ['409', 'CONFLICT', 'the change conflicts with another write: read the note, then write again'],
  ['409', 'PENDING', 'the change is kept and saved with the next write: do not send it again'],
  ['413', 'PAYLOAD_TOO_LARGE', 'the request is over 1 MB, or your memories are over their size'],
] as const;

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

export const ENDPOINT_TEXTS: Record<string, EndpointText> = {
  'GET /memories': {
    group: 'Memories',
    description: 'Lists every memory of the token user, with its counts and its last change.',
    result: { memories: [{ ...MEMORY, version: REV }] },
  },
  'POST /memories': {
    group: 'Memories',
    description:
      'Creates a memory. A new name answers 201; a name that exists answers 200 with that memory.',
    params: {
      name: '1-64 characters from `A-Z a-z 0-9 _ -`. It starts with a letter or a digit. `connect`, `tokens` and `export` are reserved.',
    },
    sample: { body: { name: 'work' } },
    result: { name: 'work', files: 0, folders: 0, sizeBytes: 0, updated: null, version: null },
    errors: [['409', 'CONFLICT', 'you are at the limit of memories']],
  },
  'GET /memories/export': {
    group: 'Memories',
    summary: 'Export every memory as markdown in one zip',
    description:
      'Sends one zip with a folder for each memory and every file as stored, frontmatter included. The limit is 256 MB for each memory and 512 MB for the export. One export at a time runs for each user.',
    errors: [
      ['413', 'PAYLOAD_TOO_LARGE', 'the export is over a limit: copy the memories with git'],
      ['503', 'UNAVAILABLE', 'another export runs, or a memory could not be read: try again'],
    ],
  },
  'GET /memories/{memory}': {
    group: 'Memories',
    description:
      'The counts, the size and the last change of one memory. `version` is its newest commit: it changes only when the content changes.',
    result: { ...MEMORY, version: REV },
  },
  'DELETE /memories/{memory}': {
    group: 'Memories',
    summary: 'Delete a memory',
    description: 'Removes the memory with all its notes. Export it first when you want a copy.',
    result: { name: 'work', deleted: true },
  },
  'GET /memories/{memory}/notes': {
    group: 'Notes',
    description:
      'The folder tree of a memory, as `memory_list` shows it. A folder that is too large is marked `truncated`: ask for that folder. When there are more files, `nextCursor` opens the next page.',
    params: { limit: 'Files in one page: at most 500. The default is 200.' },
    sample: { query: 'folder=work' },
    result: { folder: 'work', entries: [{ type: 'file', ...NOTE }], truncated: false, files: 1 },
  },
  'GET /memories/{memory}/search': {
    group: 'Notes',
    description:
      'Finds literal text in titles, bodies and tags, as `memory_search` does. `score` is the number of matches. The answer has snippets, never full notes, and `nextCursor` when there are more results.',
    params: {
      q: 'The text to find, without case. It is one exact substring, not a list of words.',
      limit: 'Results in one page: at most 50. The default is 20.',
    },
    sample: { query: 'q=roadmap' },
    result: { results: [{ ...NOTE, snippet: '...the roadmap for spring...', score: 3 }] },
  },
  'GET /memories/{memory}/notes/{path}': {
    group: 'Notes',
    description: 'One note in full: the frontmatter, the markdown body and the tags.',
    result: {
      path: 'work/plan.md',
      title: 'plan',
      frontmatter: { tags: ['work'] },
      body: '# Plan\n\nThe roadmap for spring.',
      tags: ['work'],
      updated: UPDATED,
      deleted: false,
      sizeBytes: 58,
    },
  },
  'PUT /memories/{memory}/notes/{path}': {
    group: 'Notes',
    description:
      'Creates the note or replaces it in full, as `memory_write` does. Text that looks like a password, a key or a card number is refused with 400.',
    params: { frontmatter: 'The metadata of the note. It replaces all the metadata there is.' },
    sample: { body: { body: '# Plan', frontmatter: { tags: ['work'] } } },
    result: WRITTEN,
    errors: WRITE_ERRORS,
  },
  'PATCH /memories/{memory}/notes/{path}': {
    group: 'Notes',
    description:
      'Changes a note that exists, as `memory_edit` does. Send `body`, `frontmatter` or both, or a text replacement.',
    params: {
      mode: 'How to change the body. `replace` is the default, `append` adds to the end, `str_replace` swaps `old_str` for `new_str`.',
      body: 'The new body or the text to append. Not used with `str_replace`.',
      frontmatter: 'Metadata keys to set. Other keys stay, and no key can be removed.',
      old_str: 'For `str_replace`: the exact text to replace. It must be in the body once.',
      new_str: 'For `str_replace`: the new text. Omit it to delete `old_str`.',
    },
    sample: { body: { mode: 'append', body: '- new item' } },
    result: WRITTEN,
    errors: WRITE_ERRORS,
  },
  'DELETE /memories/{memory}/notes/{path}': {
    group: 'Notes',
    description: 'Deletes a note, as `memory_delete` does. It stays in the history of the memory.',
    result: { path: 'work/plan.md', deleted: true },
    errors: WRITE_ERRORS.slice(0, 2),
  },
  'GET /memories/{memory}/files': {
    group: 'Files and images',
    description:
      'The folder tree with every file, not only notes. Each file has its `kind` and `sizeBytes`. Files and folders that start with a dot stay out.',
    result: {
      folder: '',
      entries: [{ type: 'file', ...NOTE, kind: 'note', sizeBytes: 58 }],
      truncated: false,
      files: 1,
    },
  },
  'GET /memories/{memory}/files/{path}': {
    group: 'Files and images',
    description:
      'One file. Text comes in `content` (up to 1 MB, then `truncated` is true) and an image in `dataUrl` (up to 5 MB). Other kinds have facts only. A path with no file answers 200 with the kind `missing`.',
    result: {
      path: 'work/plan.md',
      kind: 'note',
      mime: 'text/markdown',
      sizeBytes: 58,
      updated: UPDATED,
      encoding: 'utf8',
      content: '# Plan',
      truncated: false,
    },
  },
  'GET /memories/{memory}/images/{path}': {
    group: 'Files and images',
    description:
      'One image as a `data:` URL. When the path has no image, the same file name in another folder is used.',
    sample: { path: 'work%2Flogo.png' },
    result: { path: 'work/logo.png', type: 'image/png', size: 5120, data: 'data:image/png;...' },
    errors: [['413', 'PAYLOAD_TOO_LARGE', 'the image is over 5 MB']],
  },
  'POST /diagram': {
    group: 'Files and images',
    description:
      'Draws a mermaid source as an SVG. When the source cannot be drawn, `svg` is null and `error` says why.',
    params: { source: 'The mermaid source, at most 5000 characters.' },
    sample: { body: { source: 'graph TD; A-->B' } },
    result: { svg: '<svg ...></svg>' },
  },
  'GET /sync': {
    group: 'Sync',
    summary: 'Where your memories sync over git',
    description:
      'For sync clients. A memory is a git remote at `<git_endpoint>/<memory>.git`. This answer has no `success` and `data` around it.',
    params: { 'If-None-Match': 'The `ETag` of the previous answer. The same content answers 304.' },
    result: {
      git_endpoint: '<host>/files/memory/<user>',
      region: 'eu',
      vaults: ['default', 'work'],
      ttl: 3600,
    },
  },
  'GET /tokens': {
    group: 'Tokens',
    description: `Lists your personal tokens with their first and last call. ${APP_ONLY}`,
    appOnly: true,
    result: { tokens: [{ ...TOKEN, firstCall: UPDATED, lastCall: UPDATED }] },
  },
  'POST /tokens': {
    group: 'Tokens',
    description: `Makes a personal token. The answer shows it once. ${APP_ONLY}`,
    params: {
      label: 'A name for the token, 1-64 characters.',
      scope: 'What the token may do. `memory:write` also reads.',
      days: 'How many days the token lives: 1, 30, 90 or 365.',
    },
    appOnly: true,
    result: { ...TOKEN, token: '<the token>' },
    errors: [
      ['409', 'CONFLICT_ACTIVE', 'too many active tokens: revoke one'],
      [
        '409',
        'CONFLICT_TOTAL',
        'too many tokens before their end date: the message says when one ends',
      ],
    ],
  },
  'GET /tokens/calls': {
    group: 'Tokens',
    description: `The first and last call of each token, by id. ${APP_ONLY}`,
    appOnly: true,
    result: { calls: [{ id: TOKEN.id, firstCall: UPDATED, lastCall: UPDATED }] },
  },
  'DELETE /tokens/{id}': {
    group: 'Tokens',
    description: `Ends a token. ${APP_ONLY}`,
    appOnly: true,
    result: { id: TOKEN.id, revoked: true },
  },
};
