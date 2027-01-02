import { CodeBlock } from '@agentage/components/code-block';
import { Table, TableBody } from '@agentage/components/table';
import type {
  RefAnswer,
  RefExtension,
  RefRoute,
} from '../../lib/docs/reference/reference.types.js';
import { needsText } from '../../lib/docs/reference/texts.js';
import { HiddenHead } from '../render/hidden-head.js';
import { Cells, Inline, Label } from '../render/rows.js';
import { FieldTable } from './field-table.js';
import { TryIt } from './try-it.js';

const answerText = ({ contentType, status }: RefAnswer): string => {
  if (status === '204' || !contentType) return 'No body';
  return contentType === 'application/json' ? 'JSON' : contentType;
};

const Answers = ({ answer, errors }: Pick<RefRoute, 'answer' | 'errors'>) => (
  <Table>
    <HiddenHead names={['Status', 'Answer']} />
    <TableBody>
      {[{ status: answer.status, code: answerText(answer) }, ...errors].map(({ status, code }) => (
        <Cells key={status} cells={[status, code]} />
      ))}
    </TableBody>
  </Table>
);

const Example = ({ answer }: Pick<RefRoute, 'answer'>) => {
  if (answer.contentType !== 'application/json') return null;
  return (
    <>
      <Label>{`Example answer ${answer.status}`}</Label>
      {answer.example === undefined ? (
        <p className="m-0 text-xs text-muted-foreground">
          The contract does not describe the data of this answer.
        </p>
      ) : (
        <CodeBlock code={JSON.stringify(answer.example, null, 2)} language="json" />
      )}
    </>
  );
};

type Props = { extension: RefExtension; route: RefRoute };

const Parameters = ({ route }: Pick<Props, 'route'>) => {
  const fields = [...route.params, ...(route.body?.fields ?? [])];
  if (!fields.length) return null;
  return (
    <>
      <Label>Parameters</Label>
      <FieldTable fields={fields} />
    </>
  );
};

// The open row of a route: what it needs, takes and answers, then the call.
export const RouteDetail = ({ extension, route }: Props) => (
  <>
    <Label>Needs</Label>
    <p className="m-0 text-sm text-muted-foreground">
      <Inline text={needsText(extension.id, route)} />
    </p>
    <Parameters route={route} />
    <Label>Answers</Label>
    <Answers {...route} />
    {!route.pageOnly && <TryIt extension={extension} route={route} />}
    <Example answer={route.answer} />
  </>
);
