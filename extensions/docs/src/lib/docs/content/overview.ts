import { MCP_ENDPOINT_URL, PRIVACY_URL, TERMS_URL } from '../constants.js';
import type { DocPage } from '../types.js';
import { clientCards } from './clients.js';

// Docs index ('/') - about the project. Positioning + facts mirror the landing
// canonical copy (agentage/landing .../lib/mcp-docs.ts: DOCS_INTRO).
export const overviewDoc: DocPage = {
  slug: '',
  title: 'Agentage Memory',
  lede: 'Your AI apps forget you when you switch. Agentage gives them one shared memory. Pick your app to start.',
  keywords: [
    'one memory every AI',
    'cross-vendor AI memory',
    'files-first memory',
    'own your AI memory',
    'Claude ChatGPT Cursor memory',
  ],
  sections: [
    {
      id: 'connect-your-ai',
      title: 'Connect your AI',
      blocks: [
        { type: 'cards', cards: clientCards },
        { type: 'p', md: 'Do you know MCP? This is the one address:' },
        { type: 'code', language: 'text', code: MCP_ENDPOINT_URL },
        {
          type: 'p',
          md: `Your notes are stored in the EU, and you can export them at any time. Read the [privacy policy](${PRIVACY_URL}) and the [terms](${TERMS_URL}).`,
        },
      ],
    },
    {
      id: 'why',
      title: 'Why it is different',
      blocks: [
        {
          type: 'p',
          md: 'The same memory works in every AI app that you connect, and it is plain markdown files that you own.',
        },
      ],
    },
    {
      id: 'how-it-works',
      title: 'How it fits together',
      blocks: [
        {
          type: 'p',
          md: 'Every AI that you connect uses one address, and reads and writes the same notes.',
        },
        {
          type: 'diagram',
        },
        {
          type: 'p',
          md: 'The Obsidian plugin keeps a copy of your files on your disk, and your scripts can use the [REST API](/docs/rest-api). The contract of each tool is in [MCP tools](/docs/mcp-tools).',
        },
      ],
    },
  ],
};
