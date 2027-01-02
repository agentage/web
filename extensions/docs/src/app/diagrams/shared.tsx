import type * as React from 'react';

// The boxes and arrows of the drawings. They are plain HTML and not SVG, so the text keeps its
// size on a phone, where the parts stack.

type Children = { children: React.ReactNode };

/** The dotted ground of a drawing; the label tells a screen reader the whole story. */
export const Drawing = ({ label, children }: { label: string } & Children) => (
  <div
    className="rounded-xl border border-border p-2"
    style={{
      backgroundImage: 'radial-gradient(var(--color-border) 1px, transparent 1px)',
      backgroundSize: '22px 22px',
    }}
  >
    <div
      role="img"
      aria-label={label}
      className="grid gap-3 p-2 sm:grid-flow-col sm:auto-cols-auto sm:gap-2"
    >
      {children}
    </div>
  </div>
);

export const Part = ({ title, hot, children }: { title: string; hot?: boolean } & Children) => (
  <div
    className={`flex min-w-0 flex-col justify-center gap-3 rounded-lg border bg-card p-4 sm:px-3 ${hot ? 'border-primary' : 'border-border'}`}
  >
    <p className="m-0 text-sm font-semibold">{title}</p>
    {children}
  </div>
);

/** An address in the accent colour; it breaks before its path only. */
export const Address = ({ value }: { value: string }) => {
  const [host, ...path] = value.split('/');
  return (
    <span className="font-mono text-sm text-primary">
      {host}
      {path.map((p) => (
        <span key={p}>
          <wbr />/{p}
        </span>
      ))}
    </span>
  );
};

const BOTH = 'M2 6H26M6 2L2 6L6 10M22 2L26 6L22 10';
const ONE = 'M2 6H26M22 2L26 6L22 10';

export const Arrow = ({ oneWay }: { oneWay?: boolean }) => (
  <svg
    viewBox="0 0 28 12"
    className="w-7 rotate-90 place-self-center sm:rotate-0"
    fill="none"
    stroke="var(--color-primary)"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={oneWay ? ONE : BOTH} />
  </svg>
);
