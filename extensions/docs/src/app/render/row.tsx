import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@agentage/components/collapsible';
import { useState, type ReactNode } from 'react';

// The library trigger is one line of text; these classes let its label fill the row and wrap.
const TRIGGER =
  'group/row h-auto w-full cursor-pointer px-4 py-3 text-left [&>span:last-child]:flex-1 [&>span:last-child]:whitespace-normal';

// The library grid grows with a wide child; this keeps a code box scrolling inside the row.
const FRAME =
  'rounded-lg border border-border bg-card [&>[data-slot=collapsible-content]]:grid-cols-[minmax(0,1fr)]';

// One line of columns; on a phone the summary goes under them.
const GRID = 'grid min-w-0 items-center gap-x-3 gap-y-1';
const WITH_BADGE = `${GRID} grid-cols-[3.75rem_minmax(0,1fr)_auto] sm:grid-cols-[3.75rem_minmax(0,1.2fr)_minmax(0,1fr)_auto]`;
const PLAIN = `${GRID} grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto]`;

type Props = {
  badge?: ReactNode;
  name: ReactNode;
  summary: string;
  status: ReactNode;
  children: ReactNode;
};

/** A row that opens: a badge, the name, one line of text and a status, all free to wrap. */
export const Row = ({ badge, name, summary, status, children }: Props) => {
  const [open, setOpen] = useState(false);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className={FRAME}>
      <CollapsibleTrigger className={TRIGGER}>
        <span className={badge ? WITH_BADGE : PLAIN}>
          {badge}
          <span className="font-mono text-sm [overflow-wrap:anywhere]">{name}</span>
          <span className="text-xs font-normal text-muted-foreground group-hover/row:text-accent-foreground [overflow-wrap:anywhere] max-sm:col-span-full max-sm:row-start-2">
            {summary}
          </span>
          {status}
        </span>
      </CollapsibleTrigger>
      <CollapsibleContent className="border-t border-border px-4 py-4">
        {open && children}
      </CollapsibleContent>
    </Collapsible>
  );
};
