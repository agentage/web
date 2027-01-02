import type { RefTool } from '../../lib/docs/reference/reference.types.js';
import { Label } from '../render/rows.js';
import { FieldTable } from './field-table.js';
import { Row } from '../render/row.js';
import { ScopeBadge } from './badges.js';

const Inputs = ({ inputs }: Pick<RefTool, 'inputs'>) => {
  if (inputs?.length) return <FieldTable fields={inputs} />;
  const text = inputs ? 'None.' : 'The host shows the inputs only with a token.';
  return <p className="m-0 text-xs text-muted-foreground">{text}</p>;
};

export const ToolRows = ({ tools }: { tools: RefTool[] }) => (
  <div className="flex flex-col gap-2">
    {tools.map(({ name, description, scope, admin, inputs }) => (
      <Row
        key={name}
        name={name}
        summary={description}
        status={<ScopeBadge scope={scope} admin={admin} />}
      >
        <p className="m-0 text-sm text-muted-foreground">{description}</p>
        <Label>Inputs</Label>
        <Inputs inputs={inputs} />
      </Row>
    ))}
  </div>
);
