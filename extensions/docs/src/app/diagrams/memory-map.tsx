import type * as React from 'react';
import { MCP_ENDPOINT } from '../../lib/docs/constants.js';
import { CLIENTS } from '../../lib/docs/content/client-defs.js';
import { ClientIcon } from './client-icon.js';
import { Address, Arrow, Drawing, Part } from './shared.js';

const FILES = ['work/plan.md', 'home/recipes.md', 'ideas.md'];

const Clients = () => (
  <div className="flex flex-col gap-2">
    {CLIENTS.map((c) => (
      <span key={c.slug} className="flex items-center gap-2 text-sm whitespace-nowrap">
        <ClientIcon slug={c.slug} />
        {c.nav}
      </span>
    ))}
  </div>
);

/** The AI clients, the one address and the memory: left to right, or top to bottom on a phone. */
export const MemoryMap = (): React.JSX.Element => (
  <Drawing label="Your AI clients connect to one address, and behind it is your memory: markdown files that you own.">
    <Part title="Your AI">
      <Clients />
    </Part>
    <Arrow />
    <Part title="One address" hot>
      <Address value={MCP_ENDPOINT} />
    </Part>
    <Arrow />
    <Part title="Your memory">
      <div className="flex flex-col gap-2 font-mono text-sm">
        {FILES.map((f) => (
          <span key={f}>{f}</span>
        ))}
      </div>
      <span className="text-sm text-muted-foreground">Markdown files you own</span>
    </Part>
  </Drawing>
);
