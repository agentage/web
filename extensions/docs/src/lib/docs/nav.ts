import { clientNavItems } from './content/clients.js';

// The groups of the live sidebar, minus the coming-soon ones; slugs are app paths.
export interface DocNavEntry {
  label: string;
  slug: string;
}

export interface DocNavGroup {
  title: string;
  items: DocNavEntry[];
}

export const DOC_NAV: DocNavGroup[] = [
  {
    title: 'Get started',
    items: [
      { label: 'Overview', slug: '' },
      { label: 'MCP server', slug: 'mcp-server' },
      { label: 'MCPs', slug: 'mcps' },
      { label: 'Connectors', slug: 'connectors' },
    ],
  },
  {
    title: 'Memory',
    items: [
      { label: 'Connect a client', slug: 'connect' },
      ...clientNavItems.map(({ label, slug = '' }) => ({ label, slug })),
      { label: 'Prompt examples', slug: 'prompt-examples' },
      { label: 'MCP tools', slug: 'mcp-tools' },
      { label: 'REST API', slug: 'rest-api' },
    ],
  },
  { title: 'Resources', items: [{ label: 'Troubleshoot', slug: 'troubleshoot' }] },
];
