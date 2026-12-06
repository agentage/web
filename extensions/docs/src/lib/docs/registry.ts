import type { DocPage } from './types.js';
import { clientDocs } from './content/clients.js';
import { connectDoc } from './content/connect.js';
import { mcpServerDoc } from './content/mcp-server.js';
import { overviewDoc } from './content/overview.js';
import { promptExamplesDoc } from './content/prompt-examples.js';
import { troubleshootDoc } from './content/troubleshoot.js';

// The order of the live registry; the overview has the slug ''.
export const PAGES: DocPage[] = [
  overviewDoc,
  mcpServerDoc,
  connectDoc,
  ...clientDocs,
  promptExamplesDoc,
  troubleshootDoc,
];

export const getDoc = (slug: string): DocPage | undefined => PAGES.find((p) => p.slug === slug);
