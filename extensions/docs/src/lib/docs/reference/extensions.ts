import { ENDPOINT_TEXTS } from '../endpoint-texts.js';
import type { ContractTool } from './contract.types.js';
import { contractToolsOf, openApiOf } from './contracts.js';
import type { RefExtension, RefRoute, RefSource, RefTool } from './reference.types.js';
import { fieldsOf, routesOf, verbOf } from './routes.js';
import { SOURCES } from './sources.js';

// The Memory contract does not say that its token routes are for the page of the app; the texts do.
const isPageOnly = (id: string, { method, path }: RefRoute): boolean =>
  id === 'memory' && !!ENDPOINT_TEXTS[`${method} ${path.slice('/api/memory'.length)}`]?.appOnly;

const toolOf = ({ id, admin }: RefSource, tool: ContractTool): RefTool => {
  const scope = tool.scope === 'public' ? 'public' : verbOf(id, tool.scope, tool.name);
  return {
    name: tool.name,
    scope,
    admin: admin || scope === 'admin',
    description: (tool.description ?? '').split('\n')[0] ?? '',
    ...(tool.inputSchema && { inputs: fieldsOf({}, tool.inputSchema, 'input') }),
  };
};

const extensionOf = (source: RefSource): RefExtension => {
  const doc = openApiOf(source.id);
  const routes = routesOf(source.id, doc).map((r) => ({
    ...r,
    admin: source.admin || r.admin,
    pageOnly: r.pageOnly || isPageOnly(source.id, r),
  }));
  const tools = contractToolsOf(source.id).map((t) => toolOf(source, t));
  return { ...source, version: doc.info.version, routes, tools };
};

/** Every extension with its routes and tools, in the order of sources.json. */
export const EXTENSIONS: RefExtension[] = SOURCES.map(extensionOf);
