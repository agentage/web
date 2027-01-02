import type * as React from 'react';
import MARKS from './client-marks.json' with { type: 'json' };

type Mark = { viewBox: string; paths: { d: string; evenodd?: boolean }[]; color?: string };

const marks: Record<string, Mark> = MARKS;

// The pages that share the mark of another page.
const SAME_AS: Record<string, string> = {
  'claude-code': 'claude',
  'github-copilot-app': 'github-copilot',
};

/** The official mark of a client page, by its slug. */
export const ClientIcon = ({ slug }: { slug: string }): React.JSX.Element | null => {
  const mark = marks[SAME_AS[slug] ?? slug];
  if (!mark) return null;
  return (
    <svg
      viewBox={mark.viewBox}
      className="size-4 shrink-0"
      fill={mark.color ?? 'currentColor'}
      aria-hidden="true"
    >
      {mark.paths.map((p) => (
        <path key={p.d.slice(0, 24)} d={p.d} fillRule={p.evenodd ? 'evenodd' : undefined} />
      ))}
    </svg>
  );
};
