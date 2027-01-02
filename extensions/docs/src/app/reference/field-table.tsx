import { Table, TableBody, TableCell, TableRow } from '@agentage/components/table';
import type { RefField } from '../../lib/docs/reference/reference.types.js';
import { fieldType } from '../../lib/docs/reference/texts.js';
import { HiddenHead } from '../render/hidden-head.js';
import { Inline } from '../render/rows.js';

// The description goes under the type, so a phone has room for it.
const FieldRow = ({ field }: { field: RefField }) => (
  <TableRow>
    <TableCell className="w-40 py-2 align-top font-mono text-xs">{field.name}</TableCell>
    <TableCell className="py-2 align-top text-xs whitespace-normal">
      <span className="font-mono text-muted-foreground">{fieldType(field)}</span>
      {field.description && (
        <p className="m-0 mt-1">
          <Inline text={field.description} />
        </p>
      )}
    </TableCell>
  </TableRow>
);

export const FieldTable = ({ fields }: { fields: RefField[] }) => (
  <Table>
    <HiddenHead names={['Name', 'Type and description']} />
    <TableBody>
      {fields.map((f) => (
        <FieldRow key={`${f.in} ${f.name}`} field={f} />
      ))}
    </TableBody>
  </Table>
);
