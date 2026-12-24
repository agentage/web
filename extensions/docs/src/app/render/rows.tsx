import { Badge } from '@agentage/components/badge';
import { CodeBlock } from '@agentage/components/code-block';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@agentage/components/collapsible';
import { Table, TableBody, TableCell, TableRow } from '@agentage/components/table';
import type { ReactNode } from 'react';
import type {
  EndpointArg,
  EndpointError,
  EndpointGroup,
  HttpMethod,
  ToolArg,
  ToolBadgeColor,
  ToolGroup,
} from '../../lib/docs/types.js';

type Variant = 'success' | 'info' | 'warning' | 'secondary' | 'destructive';

const METHOD: Record<HttpMethod, Variant> = {
  GET: 'success',
  POST: 'info',
  PUT: 'warning',
  PATCH: 'secondary',
  DELETE: 'destructive',
};
const VERB: Record<ToolBadgeColor, Variant> = {
  read: 'success',
  write: 'warning',
  edit: 'secondary',
  delete: 'destructive',
};

const Label = ({ children }: { children: ReactNode }) => (
  <p className="mt-4 mb-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
    {children}
  </p>
);

// The texts of a row are one line of markdown: only `code` is used.
const Inline = ({ text }: { text: string }) =>
  text.split('`').map((part, i) =>
    i % 2 ? (
      <code key={i} className="font-mono">
        {part}
      </code>
    ) : (
      part
    )
  );

const Cells = ({ cells }: { cells: ReactNode[] }) => (
  <TableRow>
    {cells.map((c, i) => (
      <TableCell key={i} className={i < 2 ? 'font-mono text-xs whitespace-nowrap' : 'text-xs'}>
        {c}
      </TableCell>
    ))}
  </TableRow>
);

const ArgTable = ({ rows }: { rows: (EndpointArg | ToolArg)[] }) => (
  <Table>
    <TableBody>
      {rows.map((r) => (
        <Cells
          key={r.name}
          cells={[
            r.name,
            r.type,
            ...('required' in r ? [r.required] : []),
            <Inline key="d" text={r.description} />,
          ]}
        />
      ))}
    </TableBody>
  </Table>
);

type RowProps = {
  badge: ReactNode;
  name: string;
  summary: string;
  status: string;
  children: ReactNode;
};

const Row = ({ badge, name, summary, status, children }: RowProps) => (
  <Collapsible className="rounded-lg border border-border bg-card">
    <CollapsibleTrigger className="w-full px-4 py-3 text-left">
      <span className="flex min-w-0 flex-1 items-center gap-3">
        {badge}
        <span className="font-mono text-sm">{name}</span>
        <span className="hidden min-w-0 flex-1 truncate text-xs text-muted-foreground sm:inline">
          {summary}
        </span>
        <Badge variant="outline">{status}</Badge>
      </span>
    </CollapsibleTrigger>
    <CollapsibleContent className="border-t border-border px-4 py-4">{children}</CollapsibleContent>
  </Collapsible>
);

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mb-8 last:mb-0">
    <h3 className="mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
      {title}
    </h3>
    <div className="flex flex-col gap-2">{children}</div>
  </section>
);

const ErrorList = ({ errors }: { errors: EndpointError[] }) => (
  <ul className="m-0 list-none p-0 text-xs text-muted-foreground">
    {errors.map((x) => (
      <li key={x.code}>
        <code className="font-mono">{`${x.status} ${x.code}`}</code> {x.meaning}
      </li>
    ))}
  </ul>
);

export const EndpointList = ({ groups }: { groups: EndpointGroup[] }) => (
  <div className="my-4">
    {groups.map((g) => (
      <Group key={g.group} title={g.group}>
        {g.items.map((e) => (
          <Row
            key={`${e.method} ${e.path}`}
            badge={<Badge variant={METHOD[e.method]}>{e.method}</Badge>}
            name={e.path}
            summary={e.summary}
            status={e.scope}
          >
            <p className="m-0 text-sm text-muted-foreground">
              <Inline text={e.description} />
            </p>
            {e.params.length > 0 && (
              <>
                <Label>Parameters</Label>
                <ArgTable rows={e.params} />
              </>
            )}
            {e.curl && (
              <>
                <Label>Example</Label>
                <CodeBlock code={e.curl} language="bash" />
              </>
            )}
            {e.success.body && (
              <>
                <Label>{`Response ${e.success.status}`}</Label>
                <CodeBlock code={e.success.body} language="json" />
              </>
            )}
            <Label>Errors</Label>
            <ErrorList errors={e.errors} />
          </Row>
        ))}
      </Group>
    ))}
  </div>
);

export const ToolList = ({ groups }: { groups: ToolGroup[] }) => (
  <div className="my-4">
    {groups.map((g) => (
      <Group key={g.group} title={g.group}>
        {g.items.map((t) => (
          <Row
            key={t.name}
            badge={<Badge variant={VERB[t.color]}>{t.verb}</Badge>}
            name={t.name}
            summary={t.summary}
            status="Live · frozen"
          >
            <p className="m-0 text-sm text-muted-foreground">
              <Inline text={t.description} />
            </p>
            <Label>Arguments</Label>
            <ArgTable rows={t.args} />
            <Label>Example input</Label>
            <CodeBlock code={t.input} language="json" />
            <Label>Result</Label>
            <CodeBlock code={t.result} language="json" />
            {t.behavior && (
              <>
                <Label>Behavior</Label>
                <p className="m-0 text-xs text-muted-foreground">{t.behavior}</p>
              </>
            )}
          </Row>
        ))}
      </Group>
    ))}
  </div>
);
