import type { DocBlock, DocCard, DocNavItem, DocPage, DocSection } from '../types.js';
import { CHECK_ASK, CHECK_SAVE } from '../constants.js';
import { CLIENTS } from './client-defs.js';
import type { ClientDef } from './client-parts.js';

/** What is left to do after the button, then the other ways. */
export const stepsOf = ({ steps, ways }: ClientDef): DocBlock[] => {
  const [first, ...more] = ways;
  const after: DocBlock = { type: 'p', md: steps };
  if (!first) return [after];
  if (!more.length)
    return [after, { type: 'p', md: `If the button does not work, do this:\n\n${first.md}` }];
  return [after, { type: 'p', md: 'Other ways to connect:' }, { type: 'clienttabs', tabs: ways }];
};

const text = (code: string): DocBlock => ({ type: 'code', language: 'text', code });

const checkSection = ({ checkNote }: ClientDef): DocSection => ({
  id: 'check',
  title: 'Check that it works',
  blocks: [
    ...(checkNote ? [{ type: 'p' as const, md: checkNote }] : []),
    { type: 'p', md: 'Save something:' },
    text(CHECK_SAVE),
    { type: 'p', md: 'Then open a **new** chat and ask for it:' },
    text(CHECK_ASK),
  ],
});

const NEXT_SECTION: DocSection = {
  id: 'whats-next',
  title: 'What is next',
  blocks: [
    {
      type: 'p',
      md: '- [Prompt examples](/docs/prompt-examples): what to ask, and how to make your AI use the memory by itself.\n- [Troubleshoot](/docs/troubleshoot): what to do when the tools are missing.',
    },
  ],
};

export const clientDocs: DocPage[] = CLIENTS.map((c) => ({
  slug: c.slug,
  title: c.title,
  lede: c.lede,
  action: c.action,
  keywords: [c.nav, `${c.nav} MCP`, `connect ${c.nav}`, `${c.nav} memory`, `${c.nav} MCP server`],
  sections: [{ id: 'setup', title: 'Steps', blocks: stepsOf(c) }, checkSection(c), NEXT_SECTION],
}));

/** The rows of the clients in the menu. */
export const clientNavItems: DocNavItem[] = CLIENTS.map((c) => ({ label: c.nav, slug: c.slug }));

/** A card for each client page, and the last one for any other client. */
export const clientCards: DocCard[] = [
  ...CLIENTS.map(({ nav, slug, note }) => ({ title: nav, slug, note })),
  { title: 'Other clients', slug: 'connect', note: 'Use the address' },
];
