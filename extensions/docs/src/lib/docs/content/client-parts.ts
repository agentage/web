import { MCP_ENDPOINT_URL } from '../constants.js';
import type { ClientTab, DocAction } from '../types.js';

// One entry per MCP client: its page, its card, its menu row and its steps in docs.md come from here.
export interface ClientDef {
  slug: string;
  /** The label in the menu and on the card. */
  nav: string;
  /** The line on the card. */
  note: string;
  title: string;
  lede: string;
  action: DocAction;
  /** What is left to do after the button. */
  steps: string;
  /** The ways to connect without the button; with more than one, the reader picks one of them. */
  ways: ClientTab[];
  /** What to do before the check prompts work. */
  checkNote?: string;
}

export const fence = (code: string, language: string): string =>
  `\`\`\`${language}\n${code}\n\`\`\``;

export const json = (code: string): string => fence(code, 'json');

/** The address in a box with a copy button, inside a numbered step. */
export const ADDRESS = `\n\n   ${fence(MCP_ENDPOINT_URL, 'text').split('\n').join('\n   ')}\n\n`;
