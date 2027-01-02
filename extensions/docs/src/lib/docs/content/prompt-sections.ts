import { TOOL_SCOPE_NOTE } from '../constants.js';
import type { DocSection } from '../types.js';

/** Three prompts for everybody, with no path and no tool name. */
export const everydaySection: DocSection = {
  id: 'everyday',
  title: 'Start with these',
  blocks: [
    {
      type: 'p',
      md: 'Connect your app first: pick it on the [overview](/docs). Save a preference:',
    },
    {
      type: 'code',
      language: 'text',
      code: 'Save to my Agentage memory: I am vegetarian and I like short answers.',
    },
    { type: 'p', md: 'Save a plan:' },
    {
      type: 'code',
      language: 'text',
      code: 'Plan a weekend in Vienna with me, then save the plan to my Agentage memory.',
    },
    { type: 'p', md: 'Ask in a new chat, or in another app:' },
    {
      type: 'code',
      language: 'text',
      code: 'What do you know about me? Look in my Agentage memory.',
    },
    {
      type: 'callout',
      variant: 'info',
      md: 'The prompts below name a note by its path, like `projects/acme/decisions.md`. If you do not know the path, give one distinctive keyword, because search finds literal text. The contracts are in [MCP tools](/docs/mcp-tools).',
    },
  ],
};

/** The rules that make a client use the memory by itself. */
export const standingSection: DocSection = {
  id: 'standing',
  title: 'Standing instructions',
  blocks: [
    {
      type: 'p',
      md: 'A prompt you paste every day belongs in the agent instructions instead. Drop this into a `CLAUDE.md`, a rules file, or a system prompt, and the agent checks memory before answering and saves what is worth keeping without being asked.',
    },
    {
      type: 'code',
      language: 'markdown',
      code: [
        'You have Agentage Memory connected over MCP: `memory_search`, `memory_read`,',
        '`memory_write`, `memory_edit`, `memory_list`, `memory_delete`.',
        '',
        '- Before answering anything about this project, search memory for the project',
        '  name and read the top hits. Say what you found before you start.',
        '- When we settle a decision, a convention, or a gotcha, save it: append to the',
        '  note that already covers the topic, or create one under `projects/<name>/`.',
        '- Prefer editing an existing note over writing a second note on the same topic.',
        '- Keep entries short and dated. Notes are markdown, addressed by path.',
        '- Never write secrets, tokens, or credentials to memory.',
      ].join('\n'),
      caption: 'Paste into your agent instructions once; it applies to every session after that.',
    },
    {
      type: 'callout',
      variant: 'info',
      md: `${TOOL_SCOPE_NOTE} With the standing instructions, every question about your project counts as a question about earlier work.`,
    },
  ],
};
