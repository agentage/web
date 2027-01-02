// The copies of scripts/refresh-contracts.mjs by extension id; a refresh replaces the files.
import memory from '../contracts/openapi.json' with { type: 'json' };
import memoryTools from '../contracts/memory.mcpc.json' with { type: 'json' };
import factory from '../contracts/agentage-code-factory/openapi.json' with { type: 'json' };
import catalog from '../contracts/catalog/openapi.json' with { type: 'json' };
import catalogTools from '../contracts/catalog/tools.json' with { type: 'json' };
import cloud from '../contracts/cloud/openapi.json' with { type: 'json' };
import cloudTools from '../contracts/cloud/tools.json' with { type: 'json' };
import infrastructure from '../contracts/infrastructure/openapi.json' with { type: 'json' };
import logsAdmin from '../contracts/logs-admin/openapi.json' with { type: 'json' };
import logs from '../contracts/logs/openapi.json' with { type: 'json' };
import logsTools from '../contracts/logs/tools.json' with { type: 'json' };
import market from '../contracts/market/openapi.json' with { type: 'json' };
import marketTools from '../contracts/market/tools.json' with { type: 'json' };
import marketplaceAdmin from '../contracts/marketplace-admin/openapi.json' with { type: 'json' };
import marketplace from '../contracts/marketplace/openapi.json' with { type: 'json' };
import mcps from '../contracts/mcps/openapi.json' with { type: 'json' };
import mcpsTools from '../contracts/mcps/tools.json' with { type: 'json' };
import platform from '../contracts/platform/openapi.json' with { type: 'json' };
import users from '../contracts/users/openapi.json' with { type: 'json' };
import type { ContractTool, OpenApi } from './contract.types.js';

// The JSON types are too exact for an index, so each file is read through the contract types.
const apis: Record<string, unknown> = {
  memory,
  mcps,
  marketplace,
  catalog,
  platform,
  market,
  cloud,
  logs,
  users,
  'logs-admin': logsAdmin,
  'marketplace-admin': marketplaceAdmin,
  infrastructure,
  'agentage-code-factory': factory,
};
const tools: Record<string, { tools: unknown }> = {
  memory: memoryTools,
  mcps: mcpsTools,
  catalog: catalogTools,
  market: marketTools,
  cloud: cloudTools,
  logs: logsTools,
};

export const openApiOf = (id: string): OpenApi => {
  if (!apis[id]) throw new Error(`contracts.ts has no contract of ${id}`);
  return apis[id] as OpenApi;
};

export const contractToolsOf = (id: string): ContractTool[] =>
  (tools[id]?.tools ?? []) as ContractTool[];
