// The six MCP tools, built from the contract file: never type a tool name or an argument here.
import contract from './contracts/memory.mcpc.json' with { type: 'json' };
import { TOOL_TEXTS } from './tool-texts.js';
import type { ToolArg, ToolBadgeColor, ToolContract, ToolGroup } from './types.js';

interface Schema {
  type?: string;
  description?: string;
  enum?: string[];
  items?: Schema;
  minimum?: number;
  maximum?: number;
}
interface Tool {
  name: string;
  scope: string;
  annotations: { readOnlyHint: boolean; destructiveHint: boolean };
  inputSchema: { properties: Record<string, Schema>; required?: string[] };
}

// The JSON type gives each tool the arguments of all as optional keys, so it does not fit an index.
const TOOLS = contract.tools as unknown as Tool[];
const COLORS: Record<string, ToolBadgeColor> = { write: 'write', edit: 'edit', delete: 'delete' };

const typeOf = (s: Schema): string => {
  if (s.enum) return s.enum.map((v) => `'${v}'`).join(' | ');
  if (s.type === 'array') return `${s.items?.type ?? 'any'}[]`;
  const range = s.minimum !== undefined && s.maximum !== undefined;
  return `${s.type ?? 'any'}${range ? `, ${s.minimum}-${s.maximum}` : ''}`;
};

// Required arguments first, else the order of the contract.
const argsOf = ({ inputSchema: { properties, required = [] } }: Tool): ToolArg[] =>
  Object.entries(properties)
    .map(([name, s]): ToolArg => ({
      name,
      type: typeOf(s),
      required: required.includes(name) ? 'required' : 'optional',
      description: s.description ?? '',
    }))
    .sort((a, b) => Number(b.required === 'required') - Number(a.required === 'required'));

const toolOf = (tool: Tool): ToolContract => {
  const text = TOOL_TEXTS[tool.name];
  if (!text) throw new Error(`tool-texts.ts has no text for ${tool.name}`);
  const verb = tool.name.replace(/^memory_/, '');
  return {
    name: tool.name,
    verb,
    color: COLORS[verb] ?? 'read',
    scope: tool.scope,
    readOnly: tool.annotations.readOnlyHint,
    destructive: tool.annotations.destructiveHint,
    args: argsOf(tool),
    ...text,
  };
};

/** What a client may know before a call: the scope and the hints of the contract. */
export const hintsOf = ({ scope, readOnly, destructive }: ToolContract): string => {
  const kind = readOnly ? 'Read-only' : destructive ? 'Destructive' : 'Writes, not destructive';
  return `Scope \`${scope}\`. ${kind}.`;
};

const groupOf = (group: string, readOnly: boolean): ToolGroup => ({
  group,
  items: TOOLS.filter((t) => t.annotations.readOnlyHint === readOnly).map(toolOf),
});

export const MCP_TOOL_GROUPS: ToolGroup[] = [groupOf('Read', true), groupOf('Write', false)];

export const MCP_TOOLS: ReadonlyArray<readonly [string, string]> = MCP_TOOL_GROUPS.flatMap((g) =>
  g.items.map((t) => [t.name, t.summary] as const)
);
