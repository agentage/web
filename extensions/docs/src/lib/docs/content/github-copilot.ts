import {
  SIGN_IN_STEP,
  COPILOT_AGENT_JSON,
  COPILOT_APP_URL,
  COPILOT_COMMAND,
  COPILOT_IDE_JSON,
  COPILOT_SECRET,
  MCP_ENDPOINT_URL as ENDPOINT,
  TOKENS_URL,
} from '../constants.js';
import { ADDRESS, json, type ClientDef } from './client-parts.js';

const TOKENS_TAB = `[Tokens tab](${TOKENS_URL})`;

export const copilotClient: ClientDef = {
  slug: 'github-copilot',
  nav: 'GitHub Copilot',
  note: 'Copy one command',
  title: 'GitHub Copilot',
  lede: 'Add the agentage server to Copilot CLI, your IDE or the cloud agent.',
  action: { type: 'copy', label: 'Copy the command', command: COPILOT_COMMAND },
  steps: `1. Run the command in your terminal. It adds the server to Copilot CLI.\n2. Start \`copilot\` and type \`/mcp auth agentage\`.\n3. ${SIGN_IN_STEP}\n\nThe desktop app has its own page: [GitHub Copilot app](/docs/github-copilot-app). In a Business or Enterprise plan, an admin must first turn on the policy **MCP servers in Copilot**.`,
  ways: [
    {
      label: 'VS Code',
      md: 'Copilot in VS Code uses the servers of VS Code. The [VS Code](/docs/vs-code) page has a button for it.',
    },
    {
      label: 'Visual Studio',
      md: `1. Open **View**, then **GitHub Copilot Chat**, and pick **Agent**.\n2. Click the tools icon, then the plus icon.\n3. Enter the server ID \`agentage\`, pick the type **HTTP/SSE** and enter the URL \`${ENDPOINT}\`. Click **Save**.\n4. In the \`mcp.json\` file that opens, click **Auth** above the server and sign in.`,
    },
    {
      label: 'JetBrains, Xcode, Eclipse',
      md: `Make a token with **read and write** access on the ${TOKENS_TAB}. Then open the MCP settings of Copilot:\n\n- **JetBrains:** in the chat, pick Agent mode, click the tools icon, then **Add MCP Tools**.\n- **Xcode:** in the settings of GitHub Copilot for Xcode, open the **MCP** tab and click **Edit Config**.\n- **Eclipse:** click the Copilot icon, then **Edit preferences**, **GitHub Copilot**, **MCP**.\n\nAdd the server with your token in place of \`YOUR_TOKEN\`:\n\n${json(COPILOT_IDE_JSON)}\n\nDo not commit a file that holds a token.`,
    },
    {
      label: 'Cloud agent',
      md: `The agent on github.com cannot sign in with a browser, so it uses a token. You must be an admin of the repository.\n\n1. Make a token with **read** access on the ${TOKENS_TAB}, because the agent uses the tools without asking you.\n2. In the repository, add an Agents secret with the name \`${COPILOT_SECRET}\`. Its value is the word \`Bearer\`, a space and the token.\n3. Open **Settings**, **Copilot**, **MCP servers**, add this config and click **Save MCP configuration**:\n\n${json(COPILOT_AGENT_JSON)}\n\nThe agent can then read your notes, but not save one. To test it, ask it to list your notes. Everybody who can give work to the agent in this repository can reach your notes through it.`,
    },
  ],
};

export const copilotAppClient: ClientDef = {
  slug: 'github-copilot-app',
  nav: 'GitHub Copilot app',
  note: 'Add it in Customize',
  title: 'GitHub Copilot app',
  lede: 'Add the agentage server to the GitHub Copilot app on your desktop.',
  action: { type: 'link', label: 'Open the GitHub Copilot app', href: COPILOT_APP_URL },
  steps: `Copy this address:${ADDRESS}1. In the app, click **Customize** in the sidebar, then **MCP**.\n2. Add a custom server. If the app asks for a name, enter \`agentage\`. Paste the address and follow the prompts.\n3. ${SIGN_IN_STEP}\n\nThe server is then in the list under **Installed**. The app also has every server of Copilot CLI, so skip these steps if you did the steps on the [GitHub Copilot](/docs/github-copilot) page.\n\nThe app works with every Copilot plan. In a Business or Enterprise plan, an admin must allow the **GitHub Copilot app** and turn on the policy **MCP servers in Copilot**.`,
  ways: [],
  checkNote: 'Start a new session in the app.',
};
