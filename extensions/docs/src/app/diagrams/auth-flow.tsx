import type * as React from 'react';
import { MCP_AUTH_ORIGIN, MCP_ENDPOINT } from '../../lib/docs/constants.js';
import { Address, Arrow, Drawing, Part } from './shared.js';

const Text = ({ children }: { children: string }) => <span className="text-sm">{children}</span>;

/** The sign-in of a client, in three steps. */
export const McpAuthFlow = (): React.JSX.Element => (
  <Drawing label="Your AI asks for access, you sign in and click Allow, and your AI connects to the address with its token.">
    <Part title="1. Your AI">
      <Text>Asks for access and opens the browser</Text>
    </Part>
    <Arrow oneWay />
    <Part title="2. You" hot>
      <Text>Sign in and click Allow</Text>
      <Address value={MCP_AUTH_ORIGIN} />
    </Part>
    <Arrow oneWay />
    <Part title="3. Connected">
      <Text>Your AI uses its token at the one address</Text>
      <Address value={MCP_ENDPOINT} />
    </Part>
  </Drawing>
);
