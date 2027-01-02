// The prose and the examples of each tool. Names, arguments and types come from the contract.
export interface ToolText {
  summary: string;
  description: string;
  behavior?: string;
  /** When an agent picks this tool. */
  when: string;
  errors: string;
  input: string;
  result: string;
}

export const TOOL_TEXTS: Record<string, ToolText> = {
  memory_search: {
    summary: 'Find notes by keyword across the whole memory.',
    description:
      'Find memories by literal text, ranked by match count. Matches the query as one case-insensitive substring across titles, bodies, and tags - not semantic, not tokenized - so search a single keyword, not a phrase. Returns path + snippet + score, never full bodies.',
    behavior:
      'Returns ranked paths and snippets only, never full bodies; score is the match count, not a relevance percent. To browse the folder tree instead, use memory_list.',
    when: 'Use it when you have a keyword, and always first when you do not know the path of a note. If there is no hit, try a synonym.',
    errors: 'No hit is not an error: `results` is then empty.',
    input: `{ "query": "pkce", "limit": 5 }`,
    result: `{
  "results": [
    {
      "path": "work/tasks/auth.md",
      "title": "Auth",
      "snippet": "...enable pkce for the oauth flow...",
      "score": 3,
      "updated": "2026-07-05T21:47:55+00:00"
    }
  ],
  "nextCursor": "eyJvIjoyMH0"
}`,
  },
  memory_read: {
    summary: 'Read a note by path.',
    description:
      'Read one memory by its exact path: returns full frontmatter, markdown body, tags, and last-updated timestamp. Use a path from memory_search / memory_list, a prior write, or the user - do not guess one from a title.',
    when: 'Use it when you know the exact path, from a search, a list, an earlier write or the user. If you do not know it, call memory_search first.',
    errors:
      'The call fails when there is no note at the path. Do not guess another path: call memory_search.',
    input: `{ "path": "work/tasks/auth.md" }`,
    result: `{
  "path": "work/tasks/auth.md",
  "title": "Auth",
  "frontmatter": { "type": "task", "tags": ["project", "active"] },
  "body": "# Auth\\n\\nEnable PKCE for the OAuth flow.",
  "tags": ["project", "active"],
  "updated": "2026-07-05T21:47:55+00:00",
  "deleted": false
}`,
  },
  memory_list: {
    summary: 'Browse the folder tree - subfolders with file counts, two levels deep.',
    description:
      'Browse the memory as a folder tree: files and subfolders under a folder, two levels deep by default, with per-folder file counts. No bodies, no ranking.',
    behavior:
      'A folder tree two levels deep with recursive file counts; folders over the per-folder entry limit are flagged truncated and not expanded - call memory_list again with that folder to see inside.',
    when: 'Use it to see what exists and how it is organized, or to find every note with a tag. If you have a keyword, use memory_search.',
    errors:
      'A folder with too many entries is not an error: it has `truncated` set to true. Call memory_list with that folder.',
    input: `{ "folder": "work", "depth": 2 }`,
    result: `{
  "folder": "work",
  "entries": [
    {
      "type": "folder",
      "path": "work/tasks",
      "files": 12,
      "entries": [
        {
          "type": "file",
          "path": "work/tasks/auth.md",
          "title": "Auth",
          "updated": "2026-07-05T21:47:55+00:00"
        }
      ]
    },
    {
      "type": "file",
      "path": "work/plan.md",
      "title": "Plan",
      "updated": "2026-07-04T10:00:00+00:00"
    }
  ],
  "truncated": false,
  "files": 13
}`,
  },
  memory_write: {
    summary: 'Create or replace a note.',
    description:
      "This is the user's persistent memory - save durable facts, notes, preferences, and decisions here. Creates a new memory or fully overwrites the one at path, replacing the entire body and frontmatter.",
    behavior:
      'Idempotent full replace - overwrites the whole body and frontmatter. To change only part of an existing memory, use memory_edit.',
    when: 'Use it when the user asks to remember or save something, or states a lasting fact, preference or decision, and you have the complete text. For a small change to an existing note, use memory_edit.',
    errors:
      'The call is refused when the text has a secret, a password, an API key, a one-time code, or a payment or government ID.',
    input: `{
  "path": "projects/acme/stack.md",
  "body": "# Stack\\n\\nWe use Postgres for full-text search.",
  "frontmatter": { "type": "note", "tags": ["project"] }
}`,
    result: `{ "path": "projects/acme/stack.md", "updated": "2026-07-06T08:00:00+00:00" }`,
  },
  memory_edit: {
    summary: 'Apply a targeted edit to a note.',
    description:
      'Amend an existing memory in place. mode=str_replace swaps one exact text match without resending the note; append adds to the end; replace overwrites the whole body; frontmatter always shallow-merges. Fails not-found if the path does not exist - use memory_write to create.',
    behavior:
      'Frontmatter shallow-merges top-level keys (nested values replaced wholesale) and a key cannot be removed via edit - use memory_write to fully replace.',
    when: 'Use it to change a part of an existing note. For a small change, set `mode` to `str_replace`. To add text at the end, set it to `append`.',
    errors:
      'The call fails when there is no note at the path: use memory_write to create it. In `str_replace`, `old_str` must match the text exactly and must appear only once, so read the note first. Secrets are refused, as in memory_write.',
    input: `{
  "path": "projects/acme/stack.md",
  "mode": "str_replace",
  "old_str": "Postgres",
  "new_str": "Postgres 16"
}`,
    result: `{ "path": "projects/acme/stack.md", "updated": "2026-07-06T08:01:00+00:00" }`,
  },
  memory_delete: {
    summary: 'Remove a note.',
    description:
      'Soft-delete (forget) a memory by path. Returns not-found if the path does not exist. To remove only part of a memory, use memory_edit.',
    behavior: 'Recoverable soft-delete - the memory is tombstoned in git history, not destroyed.',
    when: 'Use it when the user wants to forget a whole note. To remove only a part of it, use memory_edit.',
    errors: 'The call fails when there is no note at the path.',
    input: `{ "path": "projects/acme/old.md" }`,
    result: `{ "path": "projects/acme/old.md", "deleted": true }`,
  },
};
