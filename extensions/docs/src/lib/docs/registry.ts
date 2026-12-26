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

// The order of the live registry; the overview has the slug ''.
export const PAGES: DocPage[] = [
  overviewDoc,
  mcpServerDoc,
  mcpsDoc,
  connectorsDoc,
  connectDoc,
  ...clientDocs,
  promptExamplesDoc,
  restApiDoc,
  mcpToolsDoc,
  troubleshootDoc,
];

export const getDoc = (slug: string): DocPage | undefined => PAGES.find((p) => p.slug === slug);
