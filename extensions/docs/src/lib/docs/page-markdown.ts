// One page as markdown: the source of the .md mirrors that agents read.
import { DOCS_ORIGIN } from './constants.js';
import { DIAGRAM_TEXTS } from './diagram-texts.js';
import { withMirrorLinks } from './doc-urls.js';
import { hintsOf } from './tool-contracts.js';
import type {
  ClientTab,
  CodeTab,
  DocAction,
  DocBlock,
  DocCard,
  DocPage,
  DocSection,
  Endpoint,
  EndpointError,
  EndpointGroup,
  Step,
  ToolContract,
  ToolGroup,
} from './types.js';

const NL = '\n';

const fence = (code: string, language?: string): string =>
  `\`\`\`${language ?? ''}${NL}${code}${NL}\`\`\``;

// Escape pipes and flatten newlines so a value is safe inside one table cell.
const cell = (s: string): string => s.replace(/\|/g, '\\|').replace(/\n/g, ' ');

function table(headers: string[], rows: string[][]): string {
  const head = `| ${headers.join(' | ')} |`;
  const sep = `| ${headers.map(() => '---').join(' | ')} |`;
  const body = rows.map((r) => `| ${r.map(cell).join(' | ')} |`).join(NL);
  return [head, sep, body].join(NL);
}

const blockquote = (md: string): string =>
  md
    .split(NL)
    .map((l) => (l ? `> ${l}` : '>'))
    .join(NL);

/** The tabs of a page are alternatives: each one gets a letter, and a single one needs no label. */
const optionsMd = (tabs: ClientTab[]): string =>
  tabs
    .map(({ label, md }, i) =>
      tabs.length > 1 ? `**Option ${String.fromCharCode(65 + i)}: ${label}**${NL}${NL}${md}` : md
    )
    .join(NL + NL);

const tabsMd = (tabs: CodeTab[]): string =>
  optionsMd(
    tabs.map(({ label, code, language, caption }) => ({
      label,
      md: `${fence(code, language)}${caption ? `${NL}${NL}_${caption}_` : ''}`,
    }))
  );

function stepsMd(steps: Step[]): string {
  return steps
    .map((s, i) => {
      const lines = [`**${s.title}**`];
      if (s.body) lines.push(s.body);
      if (s.code) lines.push(fence(s.code, s.language));
      // Indent continuation lines so they stay inside the numbered item.
      const inner = lines
        .join(NL + NL)
        .split(NL)
        .join(`${NL}   `);
      return `${i + 1}. ${inner}`;
    })
    .join(NL);
}

const errorMd = (x: EndpointError): string => `\`${x.status} ${x.code}\` ${x.meaning}`;

function endpointMd(e: Endpoint): string {
  const parts = [
    `#### \`${e.method} ${e.path}\``,
    `${e.summary} (scope \`${e.scope}\`)`,
    e.description,
  ];
  if (e.params.length) {
    parts.push(
      table(
        ['Parameter', 'Type', 'Description'],
        e.params.map((p) => [`\`${p.name}\``, p.type, p.description])
      )
    );
  }
  if (e.curl) parts.push(`Request:${NL}${NL}${fence(e.curl, 'bash')}`);
  const { status, body } = e.success;
  if (body) parts.push(`Response ${status}:${NL}${NL}${fence(body, 'json')}`);
  parts.push(`Errors: ${e.errors.map(errorMd).join('; ')}`);
  return parts.join(NL + NL);
}

const endpointsMd = (groups: EndpointGroup[]): string =>
  groups
    .map((g) => `### ${g.group}${NL}${NL}${g.items.map(endpointMd).join(NL + NL)}`)
    .join(NL + NL);

function toolMd(t: ToolContract): string {
  const parts = [`#### \`${t.name}\``, t.summary, hintsOf(t), t.description];
  if (t.behavior) parts.push(t.behavior);
  parts.push(`When to use: ${t.when}`, `Errors: ${t.errors}`);
  if (t.args.length) {
    parts.push(
      table(
        ['Argument', 'Type', 'Required', 'Description'],
        t.args.map((a) => [`\`${a.name}\``, a.type, a.required, a.description])
      )
    );
  }
  parts.push(`Example input:${NL}${NL}${fence(t.input, 'json')}`);
  parts.push(`Result:${NL}${NL}${fence(t.result, 'json')}`);
  return parts.join(NL + NL);
}

const toolsMd = (groups: ToolGroup[]): string =>
  groups.map((g) => `### ${g.group}${NL}${NL}${g.items.map(toolMd).join(NL + NL)}`).join(NL + NL);

/** The button of a page as text: the full address of its link, or its command. */
export const actionMd = (a: DocAction): string =>
  a.type === 'link'
    ? `**${a.label}:** ${a.href}`
    : `The command:${NL}${NL}${fence(a.command, 'bash')}`;

const cardsMd = (cards: DocCard[]): string =>
  cards.map((c) => `- [${c.title}](/docs/${c.slug}): ${c.note}`).join(NL);

function blockMd(block: DocBlock): string {
  switch (block.type) {
    case 'p':
      return block.md;
    case 'code':
      return block.caption
        ? `${fence(block.code, block.language)}${NL}${NL}_${block.caption}_`
        : fence(block.code, block.language);
    case 'tabs':
      return tabsMd(block.tabs);
    case 'clienttabs':
      return optionsMd(block.tabs);
    case 'cards':
      return cardsMd(block.cards);
    case 'callout':
      return blockquote(block.title ? `**${block.title}**${NL}${NL}${block.md}` : block.md);
    case 'steps':
      return stepsMd(block.steps);
    case 'endpoints':
      return endpointsMd(block.groups);
    case 'tools':
      return toolsMd(block.groups);
    case 'diagram':
      return DIAGRAM_TEXTS[block.name ?? 'memory-map'];
  }
}

export const blocksMd = (blocks: DocBlock[]): string => blocks.map(blockMd).join(NL + NL);

export const sectionMd = (s: DocSection): string => `## ${s.title}${NL}${NL}${blocksMd(s.blocks)}`;

export function pageMarkdown(page: DocPage, origin: string = DOCS_ORIGIN): string {
  const parts = [
    `# ${page.title}`,
    page.lede,
    ...(page.action ? [actionMd(page.action)] : []),
    ...page.sections.map(sectionMd),
  ];
  return withMirrorLinks(`${parts.join(NL + NL)}${NL}`, origin);
}
