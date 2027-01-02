// Copies the public contracts of reference/sources.json from the live hosts; --check writes nothing.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const DOCS = new URL('../src/lib/docs/', import.meta.url);
const OUT = new URL('contracts/', DOCS);
const SOURCES = JSON.parse(readFileSync(new URL('reference/sources.json', DOCS), 'utf8'));
const TIMEOUT_MS = 20_000;
const LIST = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} });

// The Memory copies keep their old names: the tests of extensions/landing read them.
const filesOf = (id) =>
  id === 'memory'
    ? { openapi: 'openapi.json', tools: 'memory.mcpc.json' }
    : { openapi: `${id}/openapi.json`, tools: `${id}/tools.json` };

const read = async (url, init) => {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
  return { status: res.status, text: await res.text() };
};

const readJson = async (url) => {
  const { status, text } = await read(url);
  if (status !== 200) throw new Error(`${url} answered ${status}`);
  return JSON.parse(text);
};

const sorted = (v) => {
  if (Array.isArray(v)) return v.map(sorted);
  if (!v || typeof v !== 'object') return v;
  return Object.fromEntries(
    Object.keys(v)
      .sort()
      .map((k) => [k, sorted(v[k])])
  );
};

// The full list of the MCP endpoint; null when the host wants a token for it.
const mcpTools = async (host, id) => {
  const headers = {
    'content-type': 'application/json',
    accept: 'application/json, text/event-stream',
  };
  const url = `https://${host}/mcp/${id}`;
  const { status, text } = await read(url, { method: 'POST', headers, body: LIST });
  if (status === 401) return null;
  if (status !== 200) throw new Error(`${url} answered ${status}`);
  const data = text.split('\n').find((line) => line.startsWith('data:'));
  return JSON.parse(data ? data.slice('data:'.length) : text).result.tools;
};

// The host document has the scope of each tool, the MCP endpoint has its inputs.
const toolsOf = async ({ host, id }, row) => {
  if (!row.tools?.length) return null;
  const full = await mcpTools(host, id);
  const tools = row.tools.map((tool) => {
    const more = full?.find((t) => t.name === tool.name);
    if (full && !more) throw new Error(`${host}/mcp/${id} does not list ${tool.name}`);
    return sorted({ ...tool, ...more });
  });
  return { tools };
};

const filesFor = async (source, hosts) => {
  const { host, id } = source;
  const row = hosts.get(host).extensions.find((e) => e.id === id);
  if (!row?.openapi) throw new Error(`${host} does not serve ${id}`);
  const names = filesOf(id);
  const tools = await toolsOf(source, row);
  return {
    [names.openapi]: await readJson(`https://${host}${row.openapi}`),
    ...(tools && { [names.tools]: tools }),
  };
};

const current = (name) => {
  try {
    return readFileSync(new URL(name, OUT), 'utf8');
  } catch {
    return '';
  }
};

const names = [...new Set(SOURCES.map((s) => s.host))];
const docs = names.map((h) => readJson(`https://${h}/.well-known/agentage-host.json`));
const hosts = new Map((await Promise.all(docs)).map((doc, i) => [names[i], doc]));
const files = Object.assign({}, ...(await Promise.all(SOURCES.map((s) => filesFor(s, hosts)))));
const textOf = (name) => `${JSON.stringify(files[name], null, 2)}\n`;
const changed = Object.keys(files).filter((name) => current(name) !== textOf(name));
const copies = readdirSync(OUT, { recursive: true }).filter((name) => name.endsWith('.json'));
const gone = copies.filter((name) => name !== 'settings.json' && !(name in files));
if (gone.length) console.log(`no longer on a live host: ${gone.join(', ')}`);

if (process.argv.includes('--check')) {
  console.log(changed.length ? `differs from live: ${changed.join(', ')}` : 'same as live');
  process.exitCode = changed.length || gone.length ? 1 : 0;
} else {
  for (const name of changed) {
    mkdirSync(new URL('.', new URL(name, OUT)), { recursive: true });
    writeFileSync(new URL(name, OUT), textOf(name));
  }
  for (const name of gone) rmSync(new URL(name, OUT));
  console.log(changed.length ? `wrote ${changed.join(', ')}` : 'no change');
}
