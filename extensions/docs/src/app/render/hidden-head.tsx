import { TableHead, TableHeader, TableRow } from '@agentage/components/table';

/** The names of the columns for a screen reader; a sighted reader has the label above the table. */
export const HiddenHead = ({ names }: { names: string[] }) => (
  <TableHeader className="sr-only">
    <TableRow>
      {names.map((n) => (
        <TableHead key={n} scope="col">
          {n}
        </TableHead>
      ))}
    </TableRow>
  </TableHeader>
);
