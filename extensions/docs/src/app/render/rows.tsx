import { Badge } from '@agentage/components/badge';
import { CodeBlock } from '@agentage/components/code-block';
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
import { hintsOf } from '../../lib/docs/tool-contracts.js';
import { HiddenHead } from './hidden-head.js';
import { Row } from './row.js';

type Variant = 'success' | 'info' | 'warning' | 'secondary' | 'destructive';

export const METHOD: Record<HttpMethod, Variant> = {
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

export const Label = ({ children }: { children: ReactNode }) => (
  <p className="mt-4 mb-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
    {children}
  </p>
);

// The texts of a row are one line of markdown: only `code` is used.
export const Inline = ({ text }: { text: string }) =>
  text.split('`').map((part, i) =>
    i % 2 ? (
      <code key={i} className="font-mono">
        {part}
      </code>
    ) : (
      part
    )
  );

export const Cells = ({ cells }: { cells: ReactNode[] }) => (
  <TableRow>
    {cells.map((c, i) => (
      <TableCell key={i} className={i < 2 ? 'font-mono text-xs whitespace-nowrap' : 'text-xs'}>
        {c}
      </TableCell>
    ))}
  </TableRow>
);

// The type and the text go under each other, so a phone has room for both.
const ArgRow = ({ arg }: { arg: EndpointArg | ToolArg }) => (
  <TableRow>
    <TableCell className="w-28 py-2 align-top font-mono text-xs [overflow-wrap:anywhere] whitespace-normal sm:w-40">
      {arg.name}
    </TableCell>
    <TableCell className="py-2 align-top text-xs [overflow-wrap:anywhere] whitespace-normal">
      <span className="font-mono text-muted-foreground">
        {'required' in arg ? `${arg.type}, ${arg.required}` : arg.type}
      </span>
      <p className="m-0 mt-1">
        <Inline text={arg.description} />
      </p>
    </TableCell>
  </TableRow>
);

const ArgTable = ({ rows }: { rows: (EndpointArg | ToolArg)[] }) => (
  <Table>
    <HiddenHead names={['Name', 'Type and description']} />
    <TableBody>
      {rows.map((r) => (
        <ArgRow key={r.name} arg={r} />
      ))}
    </TableBody>
  </Table>
);

const Note = ({ label, text }: { label: string; text: string }) => (
  <>
    <Label>{label}</Label>
    <p className="m-0 text-xs text-muted-foreground">
      <Inline text={text} />
    </p>
  </>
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
            status={<Badge variant="outline">{e.scope}</Badge>}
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
            status={<Badge variant="outline">{t.scope}</Badge>}
          >
            <p className="m-0 text-sm text-muted-foreground">
              <Inline text={t.description} />
            </p>
            <Note label="Scope and hints" text={hintsOf(t)} />
            <Note label="When to use" text={t.when} />
            <Note label="Errors" text={t.errors} />
            <Label>Arguments</Label>
            <ArgTable rows={t.args} />
            <Label>Example input</Label>
            <CodeBlock code={t.input} language="json" />
            <Label>Result</Label>
            <CodeBlock code={t.result} language="json" />
            {t.behavior && <Note label="Behavior" text={t.behavior} />}
          </Row>
        ))}
      </Group>
    ))}
  </div>
);
