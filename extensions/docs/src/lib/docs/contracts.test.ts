import { describe, expect, it } from 'vitest';
import contract from './contracts/memory.mcpc.json' with { type: 'json' };
import { docsMarkdown, fullMarkdown, llmsTxt } from './markdown.js';
import meta from './page-meta.json' with { type: 'json' };
import { PAGES } from './registry.js';
import { MCP_TOOL_GROUPS } from './tool-contracts.js';

interface Schema {
  properties: Record<string, unknown>;
  required?: string[];
}
type Tool = { name: string; inputSchema: Schema; outputSchema: Schema };
const TOOLS = contract.tools as unknown as Tool[];
const NAMES = TOOLS.map((t) => t.name);

// Every text a reader or a crawler gets, except the drawings (app-part.test.tsx reads those).
const TEXT = [
  fullMarkdown(PAGES),
  docsMarkdown(),
  llmsTxt(PAGES),
  ...PAGES.flatMap((p) => p.keywords ?? []),
  JSON.stringify(meta),
].join('\n');

// `memory_*` names the family; any other memory_ word must be a tool of the contract.
const strayTools = (text: string): string[] =>
  (text.match(/\bmemory_(?!\*)\w*/g) ?? []).filter((name) => !NAMES.includes(name));

const fits = (example: string, { properties, required = [] }: Schema) => {
  const keys = Object.keys(JSON.parse(example) as object);
  expect(Object.keys(properties)).toEqual(expect.arrayContaining(keys));
  expect(keys).toEqual(expect.arrayContaining(required));
};

describe('the docs text against the MCP contract', () => {
  const rows = MCP_TOOL_GROUPS.flatMap((g) => g.items);

  it('shows every tool of the contract once', () => {
    expect(rows.map((r) => r.name).sort()).toEqual([...NAMES].sort());
  });

  it.each(TOOLS)('$name: arguments, required flags and examples fit', (tool) => {
    const row = rows.find((r) => r.name === tool.name)!;
    const { properties, required = [] } = tool.inputSchema;
    expect(row.args.map((a) => a.name).sort()).toEqual(Object.keys(properties).sort());
    const flagged = row.args.filter((a) => a.required === 'required').map((a) => a.name);
    expect(flagged.sort()).toEqual([...required].sort());
    fits(row.input, tool.inputSchema);
    fits(row.result, tool.outputSchema);
  });

  it('names no tool that is not in the contract', () => {
    expect(strayTools(TEXT)).toEqual([]);
  });

  it('the scan finds a wrong name', () => {
    expect(strayTools('`memory_*`, memory_read, memory__read, memory__*, memory_move')).toEqual([
      'memory__read',
      'memory__',
      'memory_move',
    ]);
  });
});
