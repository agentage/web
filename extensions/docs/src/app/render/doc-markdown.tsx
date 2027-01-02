import { Markdown } from '@agentage/components/markdown';
import { useEffect, useMemo, useRef, type MouseEvent } from 'react';
import { GUIDES } from '../../lib/docs/registry.js';
import { isPlainClick } from '../plain-click.js';

// Markdown table cells wrap; a table still too wide scrolls in its own box (min-w-0 column).
// The copy button of a code box is in its language bar. A link that starts a list row is 24 px high.
export const PROSE =
  'min-w-0 [&_td]:py-2 [&_td]:align-top [&_td]:whitespace-normal [&_td:first-child]:whitespace-nowrap [&_li>a:first-child]:inline-block [&_li>a:first-child]:py-0.5';

// A link to a docs page in either form: the id form /docs and /docs/<slug>, or the primary
// form /<slug> (the page slugs only; the other root paths are the files of the host). The
// shell gives the app its route path, so a plain click navigates inside the app either way.
// The bare / is left out on purpose: on a host where the docs are not the primary extension
// it is the site home, and a page text carries no link to it.
const ROOT_SLUGS = GUIDES.filter((p) => p.slug !== '')
  .map((p) => p.slug)
  .join('|');
const DOC_LINK = new RegExp(`^(?:/docs(?:/([a-z0-9-]+))?|/(${ROOT_SLUGS}))/?$`);

/** The app path of an internal docs link, or null for any other href. */
export const docPathOf = (href: string): string | null => {
  const m = DOC_LINK.exec(href);
  return m ? (m[1] ?? m[2] ?? '') : null;
};

const ONE_CLICK = /\]\(((?:vscode|cursor):[^)\s]+)\)/g;
const STASH = '#one-click-';

// The renderer drops the vscode: and cursor: schemes of a one-click link; they come back after it.
const stash = (md: string): { text: string; urls: string[] } => {
  const urls: string[] = [];
  const text = md.replace(ONE_CLICK, (_, url: string) => `](${STASH}${urls.push(url) - 1})`);
  return { text, urls };
};

type Props = { children: string; go: (path: string) => void; className?: string };

// Internal docs links navigate inside the shell; external ones open in a new tab as on the live site.
export const DocMarkdown = ({ children, go, className }: Props) => {
  const box = useRef<HTMLDivElement>(null);
  const { text, urls } = useMemo(() => stash(children), [children]);
  useEffect(() => {
    box.current?.querySelectorAll<HTMLAnchorElement>('a[href^="http"]').forEach((a) => {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    });
    box.current?.querySelectorAll<HTMLAnchorElement>(`a[href^="${STASH}"]`).forEach((a) => {
      a.setAttribute('href', urls[Number(a.getAttribute('href')?.slice(STASH.length))] ?? '');
    });
  });
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const href = (e.target as HTMLElement).closest('a')?.getAttribute('href');
    const path = href ? docPathOf(href) : null;
    if (path === null || !isPlainClick(e)) return;
    e.preventDefault();
    go(path);
  };
  return (
    // The click is a delegate for the real anchors inside, which a keyboard reaches.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events
    <div ref={box} className={className ?? PROSE} onClick={onClick}>
      <Markdown>{text}</Markdown>
    </div>
  );
};
