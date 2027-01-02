import { Alert } from '@agentage/components/alert';
import { CodeBlock } from '@agentage/components/code-block';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@agentage/components/tabs';
import type { ReactNode } from 'react';
import { McpAuthFlow } from '../diagrams/auth-flow.js';
import { MemoryMap } from '../diagrams/memory-map.js';
import type { CalloutVariant, DocBlock } from '../../lib/docs/types.js';
import { CardGrid } from './card-grid.js';
import { DocMarkdown } from './doc-markdown.js';
import { EndpointList, ToolList } from './rows.js';

type Go = (path: string) => void;

const CALLOUT: Record<CalloutVariant, 'info' | 'warning' | 'success'> = {
  info: 'info',
  warning: 'warning',
  success: 'success',
};

const Caption = ({ children }: { children: ReactNode }) => (
  <p className="mt-1.5 mb-0 text-xs text-muted-foreground">{children}</p>
);

type TabPane = { label: string; body: ReactNode };

const TabSet = ({ panes }: { panes: TabPane[] }) => (
  <Tabs defaultValue={panes[0]?.label}>
    <TabsList wrap>
      {panes.map((p) => (
        <TabsTrigger key={p.label} value={p.label}>
          {p.label}
        </TabsTrigger>
      ))}
    </TabsList>
    {panes.map((p) => (
      <TabsContent key={p.label} value={p.label}>
        {p.body}
      </TabsContent>
    ))}
  </Tabs>
);

const Steps = ({ steps, go }: { steps: Extract<DocBlock, { type: 'steps' }>['steps']; go: Go }) => (
  <ol className="m-0 flex list-none flex-col gap-4 p-0">
    {steps.map((s, i) => (
      <li key={s.title} className="flex gap-3">
        <span
          aria-hidden="true"
          className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-xs font-semibold"
        >
          {i + 1}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <p className="m-0 text-sm font-medium">{s.title}</p>
          {s.body && <DocMarkdown go={go}>{s.body}</DocMarkdown>}
          {s.code && <CodeBlock code={s.code} language={s.language} />}
        </div>
      </li>
    ))}
  </ol>
);

export const BlockView = ({ block, go }: { block: DocBlock; go: Go }) => {
  switch (block.type) {
    case 'p':
      return <DocMarkdown go={go}>{block.md}</DocMarkdown>;
    case 'code':
      return (
        <figure className="m-0">
          <CodeBlock code={block.code} language={block.language} wrap={block.language === 'text'} />
          {block.caption && <Caption>{block.caption}</Caption>}
        </figure>
      );
    case 'tabs':
      return (
        <TabSet
          panes={block.tabs.map((t) => ({
            label: t.label,
            body: (
              <>
                <CodeBlock code={t.code} language={t.language} />
                {t.caption && <Caption>{t.caption}</Caption>}
              </>
            ),
          }))}
        />
      );
    case 'clienttabs':
      return (
        <TabSet
          panes={block.tabs.map((t) => ({
            label: t.label,
            body: <DocMarkdown go={go}>{t.md}</DocMarkdown>,
          }))}
        />
      );
    case 'cards':
      return <CardGrid cards={block.cards} go={go} />;
    case 'callout':
      return (
        <Alert role="note" variant={CALLOUT[block.variant]} title={block.title}>
          <DocMarkdown go={go} className="min-w-0">
            {block.md}
          </DocMarkdown>
        </Alert>
      );
    case 'steps':
      return <Steps steps={block.steps} go={go} />;
    case 'endpoints':
      return <EndpointList groups={block.groups} />;
    case 'tools':
      return <ToolList groups={block.groups} />;
    case 'diagram':
      return block.name === 'mcp-auth-flow' ? <McpAuthFlow /> : <MemoryMap />;
  }
};
