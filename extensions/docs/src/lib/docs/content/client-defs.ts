import {
  CHATGPT_PLUGINS_URL,
  CLAUDE_ADD_URL,
  CLAUDE_CODE_COMMAND,
  CLAUDE_CODE_MCP_JSON,
  CLAUDE_CODE_TOKEN_COMMAND,
  CLAUDE_CONNECTORS_URL,
  CURSOR_ADD_URL,
  CURSOR_MCP_JSON,
  GROK_CONNECTORS_URL,
  SIGN_IN_STEP,
  TOKENS_URL,
  VSCODE_ADD_URL,
  VSCODE_COMMAND,
  VSCODE_MCP_JSON,
} from '../constants.js';
import { ADDRESS, fence, json, type ClientDef } from './client-parts.js';
import { copilotAppClient, copilotClient } from './github-copilot.js';

export const CLIENTS: ClientDef[] = [
  {
    slug: 'claude',
    nav: 'Claude',
    note: 'Add in one click',
    title: 'Claude (Desktop & claude.ai)',
    lede: 'Add Agentage Memory as a custom connector in Claude Desktop or claude.ai.',
    action: { type: 'link', label: 'Add to Claude', href: CLAUDE_ADD_URL },
    steps: `1. The button opens claude.ai in your browser, with the name and the address filled in. Check them and confirm.\n2. ${SIGN_IN_STEP}\n\nThe connector belongs to your Claude account, so it also works in Claude Desktop. In a Team or Enterprise plan, an owner adds the connector first.`,
    ways: [
      {
        label: 'By hand',
        md: `1. Open the [connectors page](${CLAUDE_CONNECTORS_URL}) of Claude.\n2. Click **+ Add**, then **Add custom connector**.\n3. Enter this address and click **Continue**:${ADDRESS}4. Keep the sign-in method that Claude found and click **Add**.\n5. ${SIGN_IN_STEP}`,
      },
    ],
  },
  {
    slug: 'claude-code',
    nav: 'Claude Code',
    note: 'Copy one command',
    title: 'Claude Code',
    lede: 'Add the agentage server from the terminal, then sign in once in the browser.',
    action: { type: 'copy', label: 'Copy the command', command: CLAUDE_CODE_COMMAND },
    steps: `1. Run the command in your terminal.\n2. Start Claude Code, type \`/mcp\` and pick **agentage**.\n3. ${SIGN_IN_STEP}\n\nThe server then works in all your projects. If the tools are missing, restart Claude Code.`,
    ways: [
      {
        label: 'With a token',
        md: `Use this when no browser can open, for example on a server. Make a token with **read and write** access on the [Tokens tab](${TOKENS_URL}), put it in place of \`<token>\` and run:\n\n${fence(CLAUDE_CODE_TOKEN_COMMAND, 'bash')}\n\nThere is no sign-in after this. Claude Code keeps the token in \`~/.claude.json\`, so treat that file as a secret.`,
      },
      {
        label: 'Config file',
        md: `Save this as \`.mcp.json\` in the root folder of one project. It covers that project only, and your team gets it when you commit it.\n\n${json(CLAUDE_CODE_MCP_JSON)}\n\nThen start Claude Code in that folder, type \`/mcp\` and sign in.`,
      },
    ],
  },
  {
    slug: 'chatgpt',
    nav: 'ChatGPT',
    note: 'Add it in Plugins',
    title: 'ChatGPT',
    lede: 'Add Agentage Memory to ChatGPT on the web as a plugin.',
    action: { type: 'link', label: 'Open ChatGPT Plugins', href: CHATGPT_PLUGINS_URL },
    steps: `1. Select the plus button, then **Add custom MCP server**.\n2. Enter the name \`agentage\`. Under **Connection**, enter this server URL:${ADDRESS}3. For the authentication, pick **OAuth**.\n4. Select **I understand and want to continue**, then **Create as a plugin**.\n5. Open the new plugin in [your personal plugins](${CHATGPT_PLUGINS_URL}?view=personal) and select its plus button to install it.\n6. ${SIGN_IN_STEP}\n\nIf you do not see **Add custom MCP server**, your plan or your workspace may not allow it.`,
    ways: [],
    checkNote: 'Start a new chat, type `@` and pick the agentage plugin.',
  },
  {
    slug: 'cursor',
    nav: 'Grok Build (Cursor)',
    note: 'Add in one click',
    title: 'Grok Build (Cursor)',
    lede: 'Cursor is now called Grok Build. Add the agentage server to it.',
    action: { type: 'link', label: 'Add to Grok Build', href: CURSOR_ADD_URL },
    steps: `1. Grok Build opens and asks about the server. Confirm it.\n2. ${SIGN_IN_STEP}\n\nThe server is then in the list under **Customize**, **MCPs**. Do you use Grok, the chat app? Go to the [Grok](/docs/grok) page.`,
    ways: [
      {
        label: 'Config file',
        md: `Add the server to \`~/.cursor/mcp.json\`. The file kept its old name. Then restart Grok Build and sign in when it asks:\n\n${json(CURSOR_MCP_JSON)}`,
      },
    ],
  },
  {
    slug: 'vs-code',
    nav: 'VS Code',
    note: 'Add in one click',
    title: 'VS Code',
    lede: 'Add the agentage server to VS Code.',
    action: { type: 'link', label: 'Install in VS Code', href: VSCODE_ADD_URL },
    steps: `1. VS Code opens and shows the server. Check it and install it.\n2. ${SIGN_IN_STEP}`,
    ways: [
      {
        label: 'All projects',
        md: `Run the command \`MCP: Open User Configuration\` and add the server to the file that opens. VS Code opens the browser for the sign-in on first use.\n\n${json(VSCODE_MCP_JSON)}`,
      },
      {
        label: 'Terminal',
        md: `Run this in Bash. It adds the server to your user profile:\n\n${fence(VSCODE_COMMAND, 'bash')}`,
      },
      {
        label: 'One project',
        md: `Save this as \`.vscode/mcp.json\`. It covers one project only. VS Code opens the browser for the sign-in on first use.\n\n${json(VSCODE_MCP_JSON)}`,
      },
    ],
  },
  copilotClient,
  copilotAppClient,
  {
    slug: 'grok',
    nav: 'Grok',
    note: 'Add it in Connectors',
    title: 'Grok',
    lede: 'Add Agentage Memory to Grok as a custom connector.',
    action: { type: 'link', label: 'Open Grok Connectors', href: GROK_CONNECTORS_URL },
    steps: `1. Click **New Connector**, then pick **Custom**.\n2. Enter this server address:${ADDRESS}3. ${SIGN_IN_STEP}\n\nThis page is for Grok, the chat app. For the coding app, go to the [Grok Build (Cursor)](/docs/cursor) page.`,
    ways: [],
  },
];
