import type { DocPage } from './types.js';
import { clientDocs } from './content/clients.js';
import { connectDoc } from './content/connect.js';
import { connectorsDoc } from './content/connectors.js';
import { mcpServerDoc } from './content/mcp-server.js';
import { mcpsDoc } from './content/mcps.js';
import { mcpToolsDoc } from './content/mcp-tools.js';
import { overviewDoc } from './content/overview.js';
import { promptExamplesDoc } from './content/prompt-examples.js';
import { restApiDoc } from './content/rest-api.js';
import { troubleshootDoc } from './content/troubleshoot.js';

/** Every guide, also one with `audience: 'admin'`, in the order of the menu; the overview has the slug ''. */
export const GUIDES: DocPage[] = [
  overviewDoc,
  ...clientDocs,
  connectDoc,
  mcpsDoc,
  connectorsDoc,
  promptExamplesDoc,
  troubleshootDoc,
  mcpToolsDoc,
  restApiDoc,
  mcpServerDoc,
];

/** The public pages: llms.txt, the sitemap, the mirrors and the manifest have only these. */
export const PAGES: DocPage[] = GUIDES.filter((p) => p.audience !== 'admin');

export const getDoc = (slug: string): DocPage | undefined => PAGES.find((p) => p.slug === slug);
