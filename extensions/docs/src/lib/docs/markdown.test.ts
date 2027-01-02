import { describe, expect, it } from 'vitest';
import { CHECK_ASK } from './constants.js';
import { CLIENTS } from './content/client-defs.js';
import { docMdUrl, docUrl, withMirrorLinks } from './doc-urls.js';
import { llmsTxt } from './llms-txt.js';
import { docsMarkdown, fullMarkdown } from './markdown.js';
import { pageMarkdown } from './page-markdown.js';
import { getDoc, PAGES } from './registry.js';
import { MCP_TOOLS } from './tool-contracts.js';

const O = 'https://o';
const llms = llmsTxt(PAGES, O);
const full = fullMarkdown(PAGES, O);
const short = docsMarkdown(O);
const mirrors = PAGES.map((p) => pageMarkdown(p, O));
const ALL: [string, string][] = [
  ['llms.txt', llms],
  ['llms-full.txt', full],
  ['docs.md', short],
  ...PAGES.map((p, i): [string, string] => [p.slug || 'overview', mirrors[i] ?? '']),
];

const FILES = ['llms.txt', 'llms-full.txt', 'docs.md'].map((f) => `${O}/${f}`);
const SERVED = [...PAGES.map((p) => docMdUrl(O, p.slug)), ...FILES];

describe('the addresses', () => {
  it('follow the docs host form: the origin, /<slug>, /overview.md, /<slug>.md', () => {
    expect([docUrl(O, ''), docUrl(O, 'connect')]).toEqual([O, `${O}/connect`]);
    expect([docMdUrl(O, ''), docMdUrl(O, 'connect')]).toEqual([
      `${O}/overview.md`,
      `${O}/connect.md`,
    ]);
  });

  it.each(ALL)('%s links only served markdown files of this host', (_, text) => {
    expect(text).not.toMatch(/\]\([/#]/);
    expect(text).not.toContain('docs.agentage.io');
    const own = text.replace(/^HTML version: .*$/m, '').match(/https:\/\/o\b[^\s)]*/g) ?? [];
    for (const url of own) expect(SERVED).toContain(url.replace(/\.$/, ''));
  });
});

describe('llms.txt', () => {
  const sections = llms.split(/^## /m).map((s) => s.split('\n')[0]);

  it('starts with the part for agents, then Connect, Use, Reference and Help', () => {
    expect(sections).toEqual([
      '# Agentage Memory',
      'For agents',
      'Connect',
      'Use',
      'Reference',
      'Help',
    ]);
    expect(llms).toContain('MCP endpoint: https://platform.agentage.io/mcp (Streamable HTTP)');
    expect(llms).toContain('claude mcp add --transport http --scope user agentage https://');
    expect(llms).toContain('{"path":"test/hello.md","body":');
    expect(llms).toContain('`~/.cursor/mcp.json`');
    expect(llms).toContain(`${O}/llms-full.txt`);
    expect(llms).toContain('](https://agentage.io/llms.txt)');
  });

  it('has one line for each public page and no other page', () => {
    const lines = llms.slice(llms.indexOf('## Connect')).match(/^- \[.*$/gm) ?? [];
    expect(lines.sort()).toEqual(
      PAGES.map((p) => `- [${p.title}](${docMdUrl(O, p.slug)}): ${p.lede}`).sort()
    );
  });
});

describe('llms-full.txt', () => {
  const fences = full.match(/^ *```[\s\S]*?^ *```$/gm) ?? [];

  it('holds every page once, each with the address of its mirror', () => {
    expect(full.split('\n---\n')).toHaveLength(PAGES.length + 1);
    for (const p of PAGES) expect(full.split(`Source: ${docMdUrl(O, p.slug)}\n`)).toHaveLength(2);
  });

  it('has no heading inside a code block, so a split on headings is safe', () => {
    expect(fences.length).toBeGreaterThan(20);
    for (const f of fences) expect(f).not.toMatch(/^ *#{1,6} /m);
  });

  it('has the check of a client once, and a link in place of the routes', () => {
    const ownCheck = CLIENTS.filter((c) => c.checkNote);
    expect(full.split(CHECK_ASK)).toHaveLength(ownCheck.length + 2);
    expect(full).not.toContain('#### `GET /memories`');
    expect(full).toContain(docMdUrl(O, 'rest-api'));
  });

  it('has the contract of each tool once', () => {
    for (const [name] of MCP_TOOLS) expect(full.split(`#### \`${name}\``)).toHaveLength(2);
  });

  it('names the server of the one address agentage in every command and config', () => {
    expect(full).not.toContain('agentage-memory');
  });
});

describe('docs.md', () => {
  it('says that it is the short version and has every part', () => {
    expect(short).toContain('This is the short version.');
    for (const h of ['## Connect', '## MCP tools', '## Example prompts', '## REST API'])
      expect(short).toContain(h);
    expect(short).toContain(`HTML version: ${O}\n`);
  });

  it('has the steps of every client page, with its ways as options and not as a sequence', () => {
    for (const { title, action, steps, ways } of CLIENTS) {
      const part = short.split(`### ${title}\n`)[1]?.split(/\n##/)[0] ?? '';
      expect(part).toContain(action.type === 'link' ? action.href : action.command);
      expect(part).toContain(withMirrorLinks(steps, O));
      for (const { md } of ways) expect(part).toContain(withMirrorLinks(md, O));
      expect(part.match(/\*\*Option [A-Z]: /g)?.length ?? 0).toBe(
        ways.length > 1 ? ways.length : 0
      );
    }
  });
});

describe('a page mirror', () => {
  it.each(CLIENTS)('of $slug and llms.txt print the link or the command of its button', (c) => {
    const value = c.action.type === 'link' ? c.action.href : c.action.command;
    const mirror = pageMarkdown(getDoc(c.slug)!, O);
    expect(mirror.split('\n## ')[0]).toContain(value);
    expect(llms).toContain(value);
  });

  it('has the drawings as text and no words about the page layout', () => {
    expect(pageMarkdown(getDoc('mcp-server')!, O)).toContain('The sign-in, step by step:');
    expect(pageMarkdown(getDoc('')!, O)).toContain('The parts, in words:');
    for (const md of mirrors) expect(md).not.toMatch(/Click a (row|tool)|Diagram omitted/);
  });
});
